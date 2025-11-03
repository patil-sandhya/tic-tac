import TicTacToe from "@/componants/tic-tac-toe";

export default function Page() {
  return (
    <main className="relative w-[100%] overflow-x-hidden flex items-center justify-center p-6">
      <div className="bg-animated" aria-hidden="true" />
      <div className="relative w-10/12 max-w-md space-y-6">
        <header className="text-center space-y-1">
          <h1 className="heading-gradient text-3xl font-semibold text-balance">Tic-Tac-Toe</h1>
          <p className="text-sm text-muted-foreground">Play as X vs the computer.</p>
        </header>
        <TicTacToe />
      </div>
    </main>
  )
}
