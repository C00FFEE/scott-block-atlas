import { useEffect, useState } from 'react';

interface ParentGateModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export function ParentGateModal({ open, onClose, onVerified }: ParentGateModalProps) {
  const [factors, setFactors] = useState<[number, number]>([7, 8]);
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open) {
      const a = 6 + Math.floor(Math.random() * 4);
      const b = 7 + Math.floor(Math.random() * 3);
      setFactors([a, b]);
      setAnswer('');
      setErrorMsg('');
    }
  }, [open]);

  if (!open) return null;

  const expected = factors[0] * factors[1];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(answer.trim(), 10) === expected) {
      onVerified();
    } else {
      setErrorMsg('答案不对，请再算一次');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="pixel-panel w-full max-w-sm space-y-3 p-6 text-center"
      >
        <div className="text-3xl">🔐</div>
        <h3 className="m-0 text-lg font-black text-white">进入家长洞察面板</h3>
        <p className="text-sm text-[#a9bdd4]">
          请回答大人验证题：
          <strong className="ml-1 text-base text-[#ffd95a]">
            {factors[0]} × {factors[1]} = ?
          </strong>
        </p>

        <input
          type="number"
          inputMode="numeric"
          autoFocus
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          placeholder="输入数字答案"
          className="w-full rounded-lg border-2 border-[#4d6485] bg-[#121a28] px-3 py-2.5 text-center text-xl font-black text-white focus:border-[#4ce0d2] focus:outline-none"
        />

        {errorMsg && <div className="text-xs font-bold text-[#ffd166]">{errorMsg}</div>}

        <div className="flex justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-slate px-5 py-2 text-sm"
          >
            取消
          </button>
          <button type="submit" className="pixel-btn pixel-btn-green px-6 py-2 text-sm">
            进入
          </button>
        </div>
      </form>
    </div>
  );
}
