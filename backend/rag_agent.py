from dotenv import load_dotenv
import os

load_dotenv()
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
import pandas as pd
from langchain_community.document_loaders import DataFrameLoader
from langchain_community.retrievers import BM25Retriever
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_classic.chains.combine_documents import create_stuff_documents_chain

embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-mpnet-base-v2")
vector_score = Chroma(
    collection_name="fault_reports",
    embedding_function=embeddings,
    persist_directory="./chroma_langchain_db"
)

data = pd.read_csv("customer_support_tickets.csv")
data["context_Column"] = data.apply(lambda row: f"Product: {row['Product Purchased']} | Subject: {row['Ticket Subject']} | Desc: {row['Ticket Description']} | Customer: {row['Customer Name']}", axis=1)
loader = DataFrameLoader(data, page_content_column="context_Column")
documents = loader.load()
bm25_retriever = BM25Retriever.from_documents(documents)
bm25_retriever.k = 25
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", google_api_key=os.getenv("Gemini"))
system_prompt = (
    "You are a senior technical support specialist. "
    "Use the following retrieved ticket reports to understand the customer's problem. "
    "\n\n"
    "Based on the issue described in the context, your task is to:"
    "1. Identify the core problem."
    "2. If a resolution isn't explicitly mentioned in the text, use your internal technical "
    "knowledge to suggest the most likely resolution or next troubleshooting steps."
    "3. Always provide the Ticket ID and Status.\n\n"
    "Context: {context}"
)

prompt = ChatPromptTemplate.from_messages(
    [
        ("system", system_prompt),
        ("human", "{input}"),
    ]
)

question_answr_chain = create_stuff_documents_chain(
    llm=model,
    prompt=prompt)
    
class Rag_Agent:

    def __init__(self,prompt):
        self.query=prompt

    def getResults(self):
        def find(query):
          bmi25_result=bm25_retriever.invoke(query)
          vector_retriever = vector_score.as_retriever(search_type="mmr", search_kwargs={"k": 10})
          vector_result=vector_retriever.invoke(query)

          combined_result=[]
          seen_content=set()

          for doc in (bmi25_result + vector_result):
            if doc.page_content not in seen_content:
              combined_result.append(doc)
              seen_content.add(doc.page_content)

          return combined_result
        retrived_docs=find(self.query)

        response=question_answr_chain.invoke({
           "context":retrived_docs,
           "input":self.query
        })

        

        return response