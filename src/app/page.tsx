export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-foreground">Welcome to MirrorNet</h1>
        <p className="text-lg text-muted-foreground">Connect and grow with your social circles</p>
        <a
          href="/login"
          className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          Get Started
        </a>
      </div>
    </div>
  );
}