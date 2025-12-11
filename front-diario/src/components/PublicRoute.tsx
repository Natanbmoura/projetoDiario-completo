import { Navigate } from "react-router-dom";

interface PublicRouteProps {
  children: React.ReactNode;
}

function PublicRoute({ children }: PublicRouteProps) {
  const token = localStorage.getItem('access_token');
  
  // Se já estiver autenticado, redireciona para home
  if (token) {
    return <Navigate to="/home" replace />;
  }
  
  return <>{children}</>;
}

export default PublicRoute;

