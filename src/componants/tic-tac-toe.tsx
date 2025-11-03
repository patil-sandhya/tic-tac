"use client"
import { useEffect, useMemo, useState } from "react"

type Cell = "X" | "O" | null
type Outcome = "X" | "O" | "draw" | null

const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function getOutcome(board: Cell[]): Outcome {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }
  if (board.every((c) => c !== null)) return "draw"
  return null
}

function findWinningMove(board: Cell[], player: Cell): number | null {
  for (const [a, b, c] of LINES) {
    const line = [board[a], board[b], board[c]]
    const counts = line.filter((v) => v === player).length
    const emptyIndex = [a, b, c].find((idx) => board[idx] === null)
    if (counts === 2 && emptyIndex !== undefined) return emptyIndex
  }
  return null
}

function getWinningLine(board: Cell[]): number[] | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return [a, b, c]
    }
  }
  return null
}

const ALL_CELLS = Array.from({ length: 9 }, (_, i) => i)
const CENTER = 4
const CORNERS = [0, 2, 6, 8]
const SIDES = [1, 3, 5, 7]

function computeAIMove(board: Cell[]): number | null {
  // 1) Win if possible
  const win = findWinningMove(board, "O")
  if (win !== null) return win
  // 2) Block opponent
  const block = findWinningMove(board, "X")
  if (block !== null) return block
  // 3) Take center
  if (board[CENTER] === null) return CENTER
  // 4) Take a corner
  for (const i of CORNERS) if (board[i] === null) return i
  // 5) Take a side
  for (const i of SIDES) if (board[i] === null) return i
  // Fallback (shouldn’t happen)
  const any = ALL_CELLS.find((i) => board[i] === null)
  return any ?? null
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [isXTurn, setIsXTurn] = useState(true) // Player (X) starts
  const outcome = useMemo(() => getOutcome(board), [board])

  const bannerClass =
    outcome === "X"
      ? "bg-primary text-white"
      : outcome === "O"
        ? "bg-destructive text-destructive-foreground"
        : "bg-muted text-muted-foreground"



  function handleCellClick(idx: number) {
    // Only allow player's move if it's their turn, game not finished, and cell empty
    if (!isXTurn || outcome !== null || board[idx] !== null) return
    setBoard((prev) => {
      const next = prev.slice()
      next[idx] = "X"
      return next
    })
    // After placing X, if no outcome yet, it's O's turn
    // We rely on effect to make the AI move after board updates
    setIsXTurn(false)
  }

  useEffect(() => {
    if (isXTurn) return
    if (outcome !== null) return
    const t = setTimeout(() => {
      setBoard((prev) => {
        const next = prev.slice()
        const move = computeAIMove(next)
        if (move !== null && next[move] === null) {
          next[move] = "O"
        }
        return next
      })
      setIsXTurn(true)
    }, 300)
    return () => clearTimeout(t)
  }, [isXTurn, outcome])

  function reset() {
    setBoard(Array(9).fill(null))
    setIsXTurn(true)
  }

  const winningLine = useMemo(() => getWinningLine(board), [board])

  const statusText = (() => {
    if (outcome === "X") return "You win!"
    if (outcome === "O") return "Computer wins."
    if (outcome === "draw") return "It's a draw."
    return isXTurn ? "Your turn (X)" : "Computer is thinking…"
  })()

  return (
    <section aria-label="Tic-tac-toe game" className="space-y-4 ">
      <div className="flex  items-center justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {statusText}
        </p>
        <button
          type="button"
          onClick={reset}
         className="rounded-xl bg-gradient-to-br from-[#a888ff] to-[#eb61ff] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
        >
          Restart
        </button>
      </div>

      <div
        className={`rounded-xl border border-border bg-secondary p-3 shadow-sm ${outcome ? "ring-2 ring-ring/40" : ""}`}
      >
        <div role="grid" aria-label="Board" className="grid grid-cols-3 gap-2">
          {board.map((value, idx) => {
            const disabled = value !== null || outcome !== null || !isXTurn

            const isWinning = !!winningLine?.includes(idx)
 const valueColorClass = value === "X" 
                  ? "text-[#3EACFF]" 
                  : value === "O" 
                  ? "text-[#FF3232]" 
                  : ""
                
                const glowStyle = isWinning 
                  ? value === "X" 
                    ? { boxShadow: "#3EACFF" } 
                    : { boxShadow: "#FF3232" }
                  : {}
            return (
              <button
                key={idx}
                role="gridcell"
                aria-label={value === null ? `Cell ${idx + 1}, empty` : `Cell ${idx + 1}, ${value}`}
                aria-disabled={disabled}
                disabled={disabled}
                onClick={() => handleCellClick(idx)}
                style={glowStyle}
                className={[
                 "aspect-square w-full rounded-2xl border-2 transition-all duration-200",
                      "flex items-center justify-center font-mono select-none",
                      "text-6xl font-black",
                      value === null ? "bg-gray/50 border-border/50" : "bg-white border-border",
                      disabled && value === null 
                        ? "opacity-50 cursor-not-allowed" 
                        : value === null 
                        ? "cursor-pointer hover:scale-105 hover:bg-white hover:border-white/30 hover:shadow-lg active:scale-95" 
                        : "cursor-default",
                      valueColorClass,
                      "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/50",
                      isWinning ? "ring-4 scale-105 animate-pulse" : "",
                      isWinning && value === "X" ? "ring-[#3EACFF]/50" : "",
                      isWinning && value === "O" ? "ring-[#FF3232]/50" : "",
                ].join(" ")}
              >
                 <span className={value ? "scale-in" : ""}>{value ?? ""}</span>
              </button>
            )
          })}
        </div>
      </div>

      {outcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-overlay" aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-result-title"
            className="relative z-10 w-[90%] max-w-sm rounded-xl border border-border bg-card p-6 shadow-lg scale-in"
          >
             <div className="text-center space-y-4">
                  <div className="text-6xl mb-4">
                    {outcome === "X" ? "🎉" : outcome === "O" ? "🤖" : "🤝"}
                  </div>
                  <h2 id="game-result-title" className="text-3xl font-bold bg-gradient-to-r from-[#a888ff] to-[#eb61ff] bg-clip-text text-transparent">
                    {outcome === "X" ? "You Win!" : outcome === "O" ? "Computer Wins" : "It's a Draw!"}
                  </h2>
                  <p className="text-muted-foreground text-lg">
                    {outcome === "X" 
                      ? "Congratulations! You beat the AI!" 
                      : outcome === "O" 
                      ? "The AI was too smart this time!" 
                      : "Well played! Nobody wins."}
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    autoFocus
                    className="mt-6 w-full rounded-xl bg-gradient-to-br from-[#a888ff] to-[#eb61ff] px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
                  >
                    Play Again
                  </button>
            </div>
          </div>
        </div>
      )}

    </section>
  )
}
