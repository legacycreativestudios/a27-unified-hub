interface BoxedLayoutProps {
  children: React.ReactNode;
}

const BoxedLayout = ({ children }: BoxedLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Container - now full width as requested */}
      <div className="w-full bg-background min-h-screen">
        {children}
      </div>
    </div>
  );
};

export default BoxedLayout;
