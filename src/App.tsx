import Board from './components/Board';
import CardModal from './components/CardModal';
import { useBoardStore } from './store/boardStore';

export default function App() {
  const activeCardId = useBoardStore((s) => s.activeCardId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      <Board />
      {activeCardId && <CardModal />}
    </div>
  );
}
