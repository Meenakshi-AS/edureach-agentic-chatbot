import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";
import { createAgent, tool } from "langchain";
import {
  ChatGoogleGenerativeAI,
  GoogleGenerativeAIEmbeddings,
} from "@langchain/google-genai";
import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { z } from "zod";

// ---- __dirname for ESM ----
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---- MongoDB client ----
let mongoClient: MongoClient | null = null;

const getMongoClient = async (): Promise<MongoClient> => {
  if (!mongoClient) {
    console.log("🔌 Connecting to MongoDB...");
    mongoClient = new MongoClient(process.env.MONGODB_URI || "");
    await mongoClient.connect();
    console.log("✅ MongoDB connected");
  }
  return mongoClient;
};

// ---- Embeddings ----
const getEmbeddings = () => {
  console.log("🔑 Checking GOOGLE_API_KEY...");
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY is not set in .env!");
  }
  console.log("✅ API key found");

  return new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY,
    model: "gemini-embedding-001", // 3072 dims
  });
};

// ---- Vector Store ----
const getVectorStore = async () => {
  const client = await getMongoClient();
  const collection = client.db("edureach_db").collection("knowledge_docs");

  console.log("📦 Using collection: edureach_db → knowledge_docs");

  return new MongoDBAtlasVectorSearch(getEmbeddings(), {
    collection: collection as any,
    indexName: "edureachvectorindex", // ✅ must match Atlas
    textKey: "text",
    embeddingKey: "embedding",
  });
};

// ============================================
// INDEXING
// ============================================
export const initializeKnowledgeBase = async (): Promise<void> => {
  console.log("🔥 RAG: Initialization started");

  const client = await getMongoClient();
  const collection = client.db("edureach_db").collection("knowledge_docs");

  const docWithEmbedding = await collection.findOne({
    embedding: { $exists: true, $not: { $size: 0 } },
  });

  if (docWithEmbedding) {
    const count = await collection.countDocuments();
    console.log(`✅ Knowledge base ready (${count} chunks with embeddings)`);
    return;
  }

  console.log("🚀 Indexing knowledge base...");

  const embeddings = getEmbeddings();

  // ---- LOAD ----
  const filePath = path.join(__dirname, "../../knowledge-base/edureach-knowledge.txt");
  console.log("📂 Loading file from:", filePath);

  const loader = new TextLoader(filePath);
  const docs = await loader.load();

  console.log("📄 Documents loaded:", docs.length);

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const allSplits = await splitter.splitDocuments(docs);
  console.log(`✂️ Split into ${allSplits.length} chunks`);

  // ---- STORE ----
  const vectorStore = new MongoDBAtlasVectorSearch(embeddings, {
    collection: collection as any,
    indexName: "edureachvectorindex",
    textKey: "text",
    embeddingKey: "embedding",
  });

  await vectorStore.addDocuments(allSplits);

  console.log("🎉 Knowledge base indexed successfully");
};

// ============================================
// RETRIEVE TOOL (FIXED)
// ============================================
const createRetrieveTool = (vectorStore: MongoDBAtlasVectorSearch) => {
  return tool(
    async ({ query }: { query: string }) => {
      console.log("🔎 Retrieving for query:", query);

      try {
        const retrievedDocs = await vectorStore.similaritySearch(query, 3);

        console.log("📚 Retrieved docs count:", retrievedDocs.length);

        if (retrievedDocs.length === 0) {
          console.log("⚠️ No documents found");
          return "No relevant information found in knowledge base.";
        }

        return retrievedDocs
          .map(
            (doc, i) =>
              `Doc ${i + 1}:\n${doc.pageContent}`
          )
          .join("\n\n");

      } catch (error) {
        console.error("❌ VECTOR SEARCH ERROR:", error);
        return "Error retrieving knowledge.";
      }
    },
    {
      name: "retrieve",
      description: "Retrieve EduReach knowledge base info",
      schema: z.object({ query: z.string() }),
    }
  );
};

// ============================================
// RAG RESPONSE (IMPROVED)
// ============================================
export const getRAGResponse = async (question: string): Promise<string> => {
  try {
    console.log("💬 User question:", question);

    const vectorStore = await getVectorStore();
    const retrieve = createRetrieveTool(vectorStore);

    const model = new ChatGoogleGenerativeAI({
      model: "gemini-2.5-flash",
      temperature: 0.7,
    });

    const agent = createAgent({
      model,
      tools: [retrieve],
      systemPrompt:
        "You are EduReach Bot, an AI counselor. " +
        "Use the retrieve tool to answer questions about courses, fees, admissions, and placements. " +
        "If some info is available, answer helpfully. " +
        "Do NOT say 'I don't know' unless nothing is retrieved.",
    });

    const result = await agent.invoke({
      messages: [{ role: "user", content: question }],
    });

    const lastMessage = result.messages.at(-1);

    return typeof lastMessage?.content === "string"
      ? lastMessage.content
      : JSON.stringify(lastMessage?.content);

  } catch (error) {
    console.error("❌ RAG Error:", error);
    return "Something went wrong. Please try again.";
  }
};