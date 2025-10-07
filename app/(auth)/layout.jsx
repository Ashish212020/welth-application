// app/(auth)/layout.jsx
const AuthLayout = ({ children }) => {
  return (
    <div className="flex items-center justify-center h-full pt-16">
      {children}
    </div>
  );
};

export default AuthLayout;