import React, { createContext, useState, useContext, useEffect } from "react";
import { User } from "../types";

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUserProfile: (userData: Partial<User>) => Promise<boolean>;
  hasPermission: (permission: string) => boolean;
}

const mockUsers: User[] = [
  {
    id: 1,
    email: "admin@texpo.ru",
    password: "admin123",
    name: "Администратор",
    role: "admin",
    status: "active",
    permissions: ["all"],
    lastLogin: "2025-03-15 15:30:00",
    registrationDate: "2025-01-01",
    phone: "+7 (900) 123-45-67",
    position: "Главный администратор",
    department: "ИТ",
    language: "ru",
    theme: "light"
  },
  {
    id: 2,
    email: "manager@texpo.ru",
    password: "manager123",
    name: "Менеджер",
    role: "manager",
    status: "active",
    permissions: ["clients.view", "clients.edit", "sales.view", "sales.edit", "reports.view"],
    lastLogin: "2025-03-14 10:15:00",
    registrationDate: "2025-01-02",
    phone: "+7 (900) 234-56-78",
    position: "Старший менеджер",
    department: "Продажи",
    language: "ru",
    theme: "light"
  },
  {
    id: 3,
    email: "user@texpo.ru",
    password: "user123",
    name: "Пользователь",
    role: "user",
    status: "active",
    permissions: ["clients.view", "sales.view"],
    lastLogin: "2025-03-10 09:45:00",
    registrationDate: "2025-01-03",
    phone: "+7 (900) 345-67-89",
    position: "Ассистент",
    department: "Поддержка",
    language: "ru",
    theme: "light"
  }
];

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Ошибка при чтении данных пользователя", error);
        localStorage.removeItem("currentUser");
      }
    }
  }, []);

  // Функция для проверки наличия у пользователя определенного разрешения
  const hasPermission = (permission: string): boolean => {
    if (!currentUser) return false;
    
    // Администраторы имеют доступ ко всему
    if (currentUser.role === "admin" || currentUser.permissions?.includes("all")) {
      return true;
    }
    
    // Проверяем наличие конкретного разрешения
    return currentUser.permissions?.includes(permission) || false;
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const user = mockUsers.find(
      (user) => user.email === email && user.password === password
    );
    
    if (user) {
      const { password, ...userWithoutPassword } = user;
      
      // Обновляем дату последнего входа
      const updatedUser = {
        ...userWithoutPassword,
        lastLogin: new Date().toISOString()
      } as User;
      
      setCurrentUser(updatedUser);
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  const updateUserProfile = async (userData: Partial<User>): Promise<boolean> => {
    if (!currentUser) return false;
    
    await new Promise((resolve) => setTimeout(resolve, 500));
    const updatedUser = { ...currentUser, ...userData };
    setCurrentUser(updatedUser);
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    return true;
  };

  const value = {
    currentUser,
    login,
    logout,
    updateUserProfile,
    hasPermission
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
