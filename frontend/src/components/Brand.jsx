import { Layers3 } from 'lucide-react';

export default function Brand({ compact = false }) {
  return (
    <div className="brand">
      <span className="brand-icon">
        <Layers3 size={27} strokeWidth={1.7} />
      </span>
      {!compact && (
        <span>
          camada<span className="brand-3d">3D</span>
          <small>SUA OFICINA 3D</small>
        </span>
      )}
    </div>
  );
}
