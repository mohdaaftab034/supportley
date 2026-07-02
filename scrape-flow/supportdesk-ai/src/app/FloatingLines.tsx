'use client';
export default function FloatingLines(props: any) {
  return <div style={{width: '100%', height: '100%', background: `linear-gradient(to right, ${props.linesGradient?.[0] || 'black'}, ${props.linesGradient?.[1] || 'gray'})`}}>FloatingLines Placeholder</div>;
}
