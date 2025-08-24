from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from pydantic import BaseModel
import re

app = FastAPI(title="AI Book Summary Search API")

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class BookSummary(BaseModel):
    id: int
    title: str
    author: str
    summary: str
    tags: List[str]
    year: int
    rating: float

ai_books_db = [
    BookSummary(
        id=1,
        title="Artificial Intelligence: A Modern Approach",
        author="Stuart Russell, Peter Norvig",
        summary="Comprehensive introduction to AI covering intelligent agents, problem-solving, knowledge representation, planning, learning, and perception. Explores both theoretical foundations and practical applications of artificial intelligence.",
        tags=["AI", "machine learning", "algorithms", "intelligent agents"],
        year=2020,
        rating=4.8
    ),
    BookSummary(
        id=2,
        title="Deep Learning",
        author="Ian Goodfellow, Yoshua Bengio, Aaron Courville",
        summary="Definitive guide to deep learning covering neural networks, optimization, regularization, convolutional networks, sequence modeling, and practical methodology for deep learning applications.",
        tags=["deep learning", "neural networks", "CNN", "RNN"],
        year=2016,
        rating=4.7
    ),
    BookSummary(
        id=3,
        title="Pattern Recognition and Machine Learning",
        author="Christopher Bishop",
        summary="Mathematical treatment of machine learning algorithms including linear models, neural networks, kernel methods, graphical models, and mixture models with Bayesian perspective.",
        tags=["machine learning", "pattern recognition", "Bayesian", "statistics"],
        year=2006,
        rating=4.6
    ),
    BookSummary(
        id=4,
        title="The Elements of Statistical Learning",
        author="Trevor Hastie, Robert Tibshirani, Jerome Friedman",
        summary="Statistical learning theory covering supervised learning, unsupervised learning, model assessment, and selection with emphasis on statistical inference and prediction accuracy.",
        tags=["statistical learning", "data mining", "regression", "classification"],
        year=2009,
        rating=4.5
    ),
    BookSummary(
        id=5,
        title="Hands-On Machine Learning",
        author="Aurélien Géron",
        summary="Practical guide to machine learning using Python, covering scikit-learn, TensorFlow, and Keras with real-world examples and end-to-end projects.",
        tags=["machine learning", "Python", "scikit-learn", "TensorFlow"],
        year=2019,
        rating=4.6
    ),
    BookSummary(
        id=6,
        title="The Hundred-Page Machine Learning Book",
        author="Andriy Burkov",
        summary="Concise overview of machine learning fundamentals covering supervised and unsupervised learning, neural networks, and practical advice for ML practitioners.",
        tags=["machine learning", "fundamentals", "practical", "concise"],
        year=2019,
        rating=4.4
    ),
    BookSummary(
        id=7,
        title="Artificial Intelligence: Structures and Strategies",
        author="George Luger",
        summary="Problem-solving approach to AI covering search algorithms, knowledge representation, expert systems, machine learning, and natural language processing.",
        tags=["AI", "problem solving", "expert systems", "NLP"],
        year=2008,
        rating=4.3
    ),
    BookSummary(
        id=8,
        title="Machine Learning Yearning",
        author="Andrew Ng",
        summary="Practical advice for structuring machine learning projects, debugging learning algorithms, and making strategic decisions in ML development.",
        tags=["machine learning", "strategy", "debugging", "projects"],
        year=2018,
        rating=4.5
    ),
    BookSummary(
        id=9,
        title="Reinforcement Learning: An Introduction",
        author="Richard Sutton, Andrew Barto",
        summary="Comprehensive introduction to reinforcement learning covering Markov decision processes, temporal difference learning, policy gradient methods, and applications.",
        tags=["reinforcement learning", "MDP", "Q-learning", "policy gradient"],
        year=2018,
        rating=4.7
    ),
    BookSummary(
        id=10,
        title="Natural Language Processing with Python",
        author="Steven Bird, Ewan Klein, Edward Loper",
        summary="Practical introduction to NLP using Python and NLTK, covering text processing, classification, information extraction, and linguistic analysis.",
        tags=["NLP", "Python", "NLTK", "text processing"],
        year=2009,
        rating=4.2
    )
]

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/books", response_model=List[BookSummary])
async def get_all_books():
    """Get all AI book summaries"""
    return ai_books_db

@app.get("/api/books/search", response_model=List[BookSummary])
async def search_books(
    q: Optional[str] = Query(None, description="Search query"),
    tag: Optional[str] = Query(None, description="Filter by tag"),
    author: Optional[str] = Query(None, description="Filter by author"),
    min_rating: Optional[float] = Query(None, description="Minimum rating")
):
    """Search AI book summaries by query, tag, author, or rating"""
    results = ai_books_db.copy()
    
    if q:
        query_lower = q.lower()
        results = [
            book for book in results
            if (query_lower in book.title.lower() or 
                query_lower in book.summary.lower() or
                query_lower in book.author.lower() or
                any(query_lower in tag.lower() for tag in book.tags))
        ]
    
    if tag:
        tag_lower = tag.lower()
        results = [
            book for book in results
            if any(tag_lower in book_tag.lower() for book_tag in book.tags)
        ]
    
    if author:
        author_lower = author.lower()
        results = [
            book for book in results
            if author_lower in book.author.lower()
        ]
    
    if min_rating is not None:
        results = [
            book for book in results
            if book.rating >= min_rating
        ]
    
    return results

@app.get("/api/books/{book_id}", response_model=BookSummary)
async def get_book(book_id: int):
    """Get a specific book summary by ID"""
    for book in ai_books_db:
        if book.id == book_id:
            return book
    return {"error": "Book not found"}

@app.get("/api/tags")
async def get_all_tags():
    """Get all available tags"""
    all_tags = set()
    for book in ai_books_db:
        all_tags.update(book.tags)
    return {"tags": sorted(list(all_tags))}
