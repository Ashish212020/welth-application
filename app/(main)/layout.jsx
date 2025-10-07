// app/(main)/layout.jsx
const MainLayout = ({ children }) => {
  return (
    <div className="container mx-auto px-4 py-8">
      {children}
    </div>
  );
};

export default MainLayout;