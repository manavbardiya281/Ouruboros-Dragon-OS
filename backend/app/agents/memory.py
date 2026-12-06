import json
import time

try:
    import chromadb
    CHROMADB_AVAILABLE = True
except ImportError:
    CHROMADB_AVAILABLE = False

class MemoryLayer:
    """
    Ouroboros Memory Layer.
    Uses ChromaDB persistent vector database if available.
    Otherwise, falls back to local SQLite storage with keyword searching.
    Stores: Threat History, Failures, Actions, Timelines.
    """
    def __init__(self):
        self.name = "Ouroboros Memory Layer"
        self.description = "Manages vector embeddings and structured history logs for system event experiences."
        self.chroma_client = None
        self.chroma_collection = None
        
        if CHROMADB_AVAILABLE:
            try:
                # Store Chroma persistent files in the workspace backend folder
                self.chroma_client = chromadb.PersistentClient(path="./chroma_db")
                self.chroma_collection = self.chroma_client.get_or_create_collection("ouroboros_memory")
            except Exception:
                self.chroma_client = None
                self.chroma_collection = None

    def store_memory(self, category, content, metadata=None):
        """
        Persists a system incident/event memory entry.
        """
        meta_json = json.dumps(metadata) if metadata else "{}"
        
        # 1. Store in ChromaDB if enabled
        if CHROMADB_AVAILABLE and self.chroma_collection:
            try:
                doc_id = f"mem_{int(time.time() * 1000)}"
                cleaned_meta = {"category": category}
                if metadata:
                    for k, v in metadata.items():
                        if isinstance(v, (str, int, float, bool)):
                            cleaned_meta[k] = v
                        else:
                            cleaned_meta[k] = str(v)
                self.chroma_collection.add(
                    documents=[content],
                    metadatas=[cleaned_meta],
                    ids=[doc_id]
                )
            except Exception:
                pass
                
        # 2. Store in local SQLite
        try:
            from ..database import add_memory_record
            add_memory_record(category, content, meta_json)
        except Exception as e:
            print(f"Memory SQL write error: {e}")

    def retrieve_memory(self, query_text, category=None, limit=15):
        """
        Searches historical event records.
        """
        if CHROMADB_AVAILABLE and self.chroma_collection:
            try:
                where_clause = {}
                if category:
                    where_clause = {"category": category}
                results = self.chroma_collection.query(
                    query_texts=[query_text],
                    n_results=limit,
                    where=where_clause
                )
                
                ret = []
                if results and results["documents"]:
                    docs = results["documents"][0]
                    metas = results["metadatas"][0]
                    ids = results["ids"][0]
                    for idx in range(len(docs)):
                        ret.append({
                            "id": ids[idx],
                            "category": metas[idx].get("category", "Incident"),
                            "content": docs[idx],
                            "metadata": metas[idx],
                            "source": "ChromaDB Vector"
                        })
                    return ret
            except Exception:
                pass

        # SQLite Fallback Search
        try:
            from ..database import get_memory_records
            records = get_memory_records(category, limit)
            
            # Filter matches by search terms
            results = []
            keywords = query_text.lower().split() if query_text and query_text != "*" else []
            
            for r in records:
                matched = True if not keywords else False
                for kw in keywords:
                    if kw in r["content"].lower() or kw in r["category"].lower():
                        matched = True
                        break
                if matched:
                    results.append({
                        "id": f"sql_{r['id']}",
                        "category": r["category"],
                        "content": r["content"],
                        "metadata": json.loads(r["metadata_json"]) if r["metadata_json"] else {},
                        "source": "SQLite Relational Fallback",
                        "timestamp": r["timestamp"]
                    })
            return results
        except Exception:
            return []
