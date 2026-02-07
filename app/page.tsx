'use client'

/**
 * Heritage Premium Chat Interface
 * Agent: Chat Agent (69870dcf379b04a07f49ee71)
 * Theme: Warm, trustworthy, timeless aesthetic
 */

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2, Send, Plus } from 'lucide-react'
import { callAIAgent } from '@/lib/aiAgent'

// TypeScript interfaces based on actual test response structure
interface AgentResponse {
  status: string
  result: {
    message: string
    context_used: string
    conversation_id: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

// Agent configuration
const CHAT_AGENT_ID = '69870dcf379b04a07f49ee71'

// Suggestion chips for welcome screen
const SUGGESTIONS = [
  'Tell me about yourself',
  'What can you help me with?',
  'How does AI work?'
]

// Typing indicator component
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce-dot"></div>
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce-dot"></div>
      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce-dot"></div>
    </div>
  )
}

// Message bubble component
function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 animate-fadeIn`}
    >
      <div
        className={`max-w-[75%] rounded-lg px-4 py-3 ${
          isUser
            ? 'bg-primary text-primary-foreground shadow-sm'
            : 'bg-card text-card-foreground shadow-md border border-border/20'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">
          {message.content}
        </p>
        <p className={`text-xs mt-2 ${
          isUser ? 'text-primary-foreground/70' : 'text-muted-foreground'
        }`}>
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>
    </div>
  )
}

// Welcome card component
function WelcomeCard({ onSuggestionClick }: { onSuggestionClick: (text: string) => void }) {
  return (
    <Card className="max-w-md mx-auto mt-8 shadow-lg border-2 border-border/30 animate-fadeIn">
      <CardContent className="pt-6">
        <h2 className="text-2xl font-serif font-semibold text-center mb-6">
          How can I help you today?
        </h2>
        <div className="flex flex-col gap-2">
          {SUGGESTIONS.map((suggestion, index) => (
            <Button
              key={index}
              variant="outline"
              className="justify-start text-left h-auto py-3 px-4 border-border hover:bg-secondary hover:text-secondary-foreground transition-colors"
              onClick={() => onSuggestionClick(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// New chat confirmation dialog (inline)
function NewChatDialog({
  isOpen,
  onConfirm,
  onCancel
}: {
  isOpen: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="max-w-md mx-4 shadow-2xl border-2 border-border">
        <CardContent className="pt-6">
          <h3 className="text-xl font-serif font-semibold mb-3">
            Start New Chat?
          </h3>
          <p className="text-muted-foreground mb-6">
            This will clear your current conversation. Are you sure you want to continue?
          </p>
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={onCancel}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Start New Chat
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showNewChatDialog, setShowNewChatDialog] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to newest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Handle sending a message
  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input.trim()

    if (!textToSend || isLoading) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Call AI agent
      const result = await callAIAgent(textToSend, CHAT_AGENT_ID)

      if (result.success && result.response) {
        const response = result.response as AgentResponse

        // Add assistant message
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.result.message,
          timestamp: new Date()
        }

        setMessages(prev => [...prev, assistantMessage])
      } else {
        // Handle error
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'I apologize, but I encountered an error processing your request. Please try again.',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Error calling agent:', error)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Enter key (Send) vs Shift+Enter (new line)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Handle new chat button
  const handleNewChat = () => {
    if (messages.length > 0) {
      setShowNewChatDialog(true)
    }
  }

  const confirmNewChat = () => {
    setMessages([])
    setInput('')
    setShowNewChatDialog(false)
  }

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    handleSend(suggestion)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b-2 border-border bg-card shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Assistant
          </h1>
          <Button
            variant="outline"
            onClick={handleNewChat}
            className="border-border hover:bg-secondary hover:text-secondary-foreground transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {messages.length === 0 ? (
            <WelcomeCard onSuggestionClick={handleSuggestionClick} />
          ) : (
            <>
              {messages.map(message => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="bg-card text-card-foreground shadow-md border border-border/20 rounded-lg">
                    <TypingIndicator />
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Section */}
      <div className="border-t-2 border-border bg-card shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef as any}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                disabled={isLoading}
                rows={1}
                className="w-full resize-none rounded-lg border-2 border-input bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed max-h-24 overflow-y-auto"
                style={{
                  minHeight: '48px',
                  lineHeight: '1.5'
                }}
              />
            </div>
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed h-12 px-6"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Press Enter to send, Shift + Enter for new line
          </p>
        </div>
      </div>

      {/* New Chat Confirmation Dialog */}
      <NewChatDialog
        isOpen={showNewChatDialog}
        onConfirm={confirmNewChat}
        onCancel={() => setShowNewChatDialog(false)}
      />
    </div>
  )
}
