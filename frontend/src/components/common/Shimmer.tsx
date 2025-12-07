import './Shimmer.scss';

interface ShimmerProps {
  width?: string;
  height?: string;
  className?: string;
}

export function Shimmer({ width = '100%', height = '20px', className = '' }: ShimmerProps) {
  return (
    <div
      className={`shimmer ${className}`}
      style={{ width, height }}
    />
  );
}

export function MessageShimmer() {
  return (
    <div className="message-shimmer">
      <Shimmer width="60px" height="60px" className="avatar" />
      <div className="content">
        <Shimmer width="40%" height="16px" className="title" />
        <Shimmer width="100%" height="16px" className="line" />
        <Shimmer width="80%" height="16px" className="line" />
      </div>
    </div>
  );
}

export function DocumentShimmer() {
  return (
    <div className="document-shimmer">
      <Shimmer width="100%" height="20px" className="title" />
      <Shimmer width="60%" height="16px" className="meta" />
      <Shimmer width="40%" height="16px" className="meta" />
    </div>
  );
}

export function ChatListShimmer() {
  return (
    <div className="chat-list-shimmer">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="chat-item-shimmer">
          <Shimmer width="40px" height="40px" className="avatar" />
          <div className="content">
            <Shimmer width="70%" height="16px" className="title" />
            <Shimmer width="50%" height="14px" className="subtitle" />
          </div>
        </div>
      ))}
    </div>
  );
}

