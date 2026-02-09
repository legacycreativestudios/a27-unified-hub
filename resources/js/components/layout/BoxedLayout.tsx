interface BoxedLayoutProps {
  children: React.ReactNode;
  hasHero?: boolean;
  alignPadding?: boolean; // New prop to sync with Navbar px-4 md:px-16
}

const BoxedLayout = ({ children, hasHero = false, alignPadding = false }: BoxedLayoutProps) => {
  return (
    <div className={`min-h-screen ${!hasHero ? 'bg-muted/20 dark:bg-black/20' : 'bg-background'} text-foreground`}>
      {/* Container - constrained when no hero is present */}
      <div className={`mx-auto bg-background min-h-screen ${!hasHero ? 'pt-24 md:pt-32 max-w-[1440px] shadow-sm ring-1 ring-border/5 border-x border-border/10' : 'w-full'}`}>
        <div className={`w-full h-full ${alignPadding ? 'px-4 md:px-16' : ''}`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default BoxedLayout;
