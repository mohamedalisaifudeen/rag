
from flask import Flask, request
from flask_cors import CORS

from rag_agent import Rag_Agent




app=Flask(__name__)
CORS(app)



@app.route("/api/ask",methods=["POST"])
def ask():
    data=request.get_json()["question"]
    print(data)
    query=Rag_Agent(data)
    return {
        "question": data, 
        "answer": query.getResults()
    }

if(__name__=="__main__"):
    app.run(debug=True,port=5000)
    

