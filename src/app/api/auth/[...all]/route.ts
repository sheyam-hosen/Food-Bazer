
import { MongoClient } from "mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const uri = process.env.DATABASE_URI;

  if (!uri) {
    return Response.json(
      {
        ok: false,
        message: "DATABASE_URI environment variable is missing",
      },
      { status: 500 }
    );
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  try {
    await client.connect();

    await client.db("bazaer-prich").command({ ping: 1 });

    return Response.json({
      ok: true,
      message: "MongoDB connected successfully",
    });
  } catch (error) {
    const err = error as Error;

    return Response.json(
      {
        ok: false,
        name: err.name,
        message: err.message,
      },
      { status: 500 }
    );
  } finally {
    await client.close().catch(() => {});
  }
}
