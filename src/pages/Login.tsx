import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { login, currentUser } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (currentUser) {
      navigate("/");
    }
  }, [currentUser, navigate]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError("Пожалуйста, заполните все поля");
      return;
    }
    
    try {
      setError(null);
      setLoading(true);
      const success = await login(email, password);
      
      if (success) {
        navigate("/");
      } else {
        setError("Неверный email или пароль");
      }
    } catch (error) {
      console.error("Ошибка входа:", error);
      setError("Произошла ошибка при входе в систему");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="login-container">
      <form onSubmit={handleSubmit} className="login-form">
        <h1>Texpo</h1>
        <p className="login-subtitle">Войдите для доступа к системе</p>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="form-group">
          <label htmlFor="email" className="form-label">Email:</label>
          <input 
            type="email" 
            id="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="form-control" 
            placeholder="example@company.com" 
            required 
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password" className="form-label">Пароль:</label>
          <input 
            type="password" 
            id="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="form-control" 
            placeholder="" 
            required 
          />
        </div>
        
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Вход..." : "Войти"}
        </button>
        
        <div className="login-help">
          <p>Тестовые учетные записи:</p>
          <ul>
            <li>admin@texpo.ru / admin123</li>
            <li>manager@texpo.ru / manager123</li>
            <li>accountant@texpo.ru / accountant123</li>
          </ul>
        </div>
      </form>
    </div>
  );
};

export default Login;
