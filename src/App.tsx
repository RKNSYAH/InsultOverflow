import type { ReactNode } from "react"
import { Link, Route, Routes } from "react-router"
import Header from "./components/Header"
import LeftSidebar from "./components/LeftSidebar"
import AskQuestion from "./components/AskQuestion"
import HelpPage from "./pages/HelpPage"
import HistoryPage from "./pages/HistoryPage"
import QuestionDetailPage from "./pages/QuestionDetailPage"

function SidebarLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-57px)] max-w-316 grid-cols-[164px_minmax(0,1fr)] [@media(max-width:640px)]:grid-cols-[minmax(0,1fr)]">
      <LeftSidebar />
      <main className="min-w-0">{children}</main>
    </div>
  )
}

function NotFound() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="mb-3 text-3xl font-semibold text-ink">Page not found</h1>
      <p className="mb-5 text-ink-muted">That URL was about as precise as an unqualified bug report.</p>
      <Link className="text-primary hover:text-primary-hover hover:underline" to="/">Return home</Link>
    </main>
  )
}

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/questions/ask" element={<AskQuestion />} />
        <Route path="/" element={<SidebarLayout><HistoryPage /></SidebarLayout>} />
        <Route path="/questions/:id" element={<SidebarLayout><QuestionDetailPage /></SidebarLayout>} />
        <Route path="/history" element={<SidebarLayout><HistoryPage /></SidebarLayout>} />
        <Route path="/help/:slug" element={<SidebarLayout><HelpPage /></SidebarLayout>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
