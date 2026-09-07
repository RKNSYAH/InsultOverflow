import Content from "./components/Content"
import Header from "./components/Header"
import LeftSidebar from "./components/LeftSidebar"

function App() {
  return (
    <>
    <Header />
    <div className="mx-auto grid min-h-[calc(100vh-57px)] max-w-316 grid-cols-[1fr_7fr] pr-6 [@media(max-width:1100px)]:grid-cols-[164px_minmax(0,1fr)] [@media(max-width:1100px)]:pr-0 [@media(max-width:640px)]:grid-cols-[minmax(0,1fr)]">
      <LeftSidebar />
      <main className="min-w-0 [&_.grid>div]:min-w-0">
        <Content />
      </main>
      
    </div>
    </>
  )
}

export default App
