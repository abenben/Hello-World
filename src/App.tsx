import { useState, useEffect } from 'react'
import { Search, BookOpen, Star, Tag, User, Calendar } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import './App.css'

interface BookSummary {
  id: number
  title: string
  author: string
  summary: string
  tags: string[]
  year: number
  rating: number
}

function App() {
  const [books, setBooks] = useState<BookSummary[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')
  const [minRating, setMinRating] = useState('')
  const [loading, setLoading] = useState(false)
  const [allTags, setAllTags] = useState<string[]>([])
  const [allAuthors, setAllAuthors] = useState<string[]>([])

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

  useEffect(() => {
    fetchAllBooks()
    fetchTags()
  }, [])

  const fetchAllBooks = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/api/books`)
      const data = await response.json()
      setBooks(data)
      
      const authors = [...new Set(data.map((book: BookSummary) => book.author))].sort() as string[]
      setAllAuthors(authors)
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTags = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags`)
      const data = await response.json()
      setAllTags(data.tags)
    } catch (error) {
      console.error('Error fetching tags:', error)
    }
  }

  const searchBooks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (searchQuery) params.append('q', searchQuery)
      if (selectedTag && selectedTag !== 'all') params.append('tag', selectedTag)
      if (selectedAuthor && selectedAuthor !== 'all') params.append('author', selectedAuthor)
      if (minRating && minRating !== 'all') params.append('min_rating', minRating)

      const response = await fetch(`${API_BASE_URL}/api/books/search?${params}`)
      const data = await response.json()
      setBooks(data)
    } catch (error) {
      console.error('Error searching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedTag('all')
    setSelectedAuthor('all')
    setMinRating('all')
    fetchAllBooks()
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    searchBooks()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="h-10 w-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">AI書籍要約検索</h1>
          </div>
          <p className="text-lg text-gray-600">人工知能関連書籍の要約を検索できます</p>
        </div>

        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              検索フィルター
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">キーワード検索</label>
                  <Input
                    type="text"
                    placeholder="タイトル、著者、要約で検索..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">タグ</label>
                  <Select value={selectedTag} onValueChange={setSelectedTag}>
                    <SelectTrigger>
                      <SelectValue placeholder="タグを選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {allTags.map((tag) => (
                        <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">著者</label>
                  <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
                    <SelectTrigger>
                      <SelectValue placeholder="著者を選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      {allAuthors.map((author) => (
                        <SelectItem key={author} value={author}>{author}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">最低評価</label>
                  <Select value={minRating} onValueChange={setMinRating}>
                    <SelectTrigger>
                      <SelectValue placeholder="評価を選択" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">すべて</SelectItem>
                      <SelectItem value="4.5">4.5以上</SelectItem>
                      <SelectItem value="4.0">4.0以上</SelectItem>
                      <SelectItem value="3.5">3.5以上</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
                  <Search className="h-4 w-4 mr-2" />
                  {loading ? '検索中...' : '検索'}
                </Button>
                <Button type="button" variant="outline" onClick={clearFilters}>
                  フィルターをクリア
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mb-4">
          <p className="text-gray-600">{books.length}件の書籍が見つかりました</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <Card key={book.id} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="text-lg line-clamp-2">{book.title}</CardTitle>
                <CardDescription className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {book.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {book.year}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {book.rating}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-4 line-clamp-4">{book.summary}</p>
                <div className="flex flex-wrap gap-2">
                  {book.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      <Tag className="h-3 w-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {books.length === 0 && !loading && (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">書籍が見つかりませんでした</h3>
            <p className="text-gray-600">検索条件を変更してもう一度お試しください</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
