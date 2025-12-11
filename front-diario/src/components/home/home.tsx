import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import axios from "axios";
import styles from "./home.module.css";
import EntryList from "../entry/EntryList";
import EntryForm from "../entry/EntryForm";

interface Entry {
  id: number;
  conteudo: string;
  data: string;
  marcacoes: string[];
  criadoEm: string;
  atualizadoEm: string;
}

function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<{ id: number; email: string; nome: string } | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user, selectedDate]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('access_token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  const normalizeDate = (dateString: string | Date): string => {
    let date: Date;
    
    if (typeof dateString === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
      }
      date = new Date(dateString);
    } else {
      date = dateString;
    }
    
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Nova função para formatar data no padrão brasileiro
  const formatDateBR = (dateString: string): string => {
    if (!dateString) return '';
    
    // Se já estiver no formato DD/MM/YYYY, retornar direto
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      return dateString;
    }
    
    // Converter de YYYY-MM-DD para DD/MM/YYYY
    const [year, month, day] = dateString.split('T')[0].split('-');
    return `${day}/${month}/${year}`;
  };

  // Nova função para converter data BR para ISO
  const convertBRtoISO = (dateBR: string): string => {
    if (!dateBR) return '';
    
    // Se já estiver no formato YYYY-MM-DD, retornar direto
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateBR)) {
      return dateBR;
    }
    
    // Converter de DD/MM/YYYY para YYYY-MM-DD
    const [day, month, year] = dateBR.split('/');
    return `${year}-${month}-${day}`;
  };

  const fetchEntries = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        'http://localhost:3000/entry',
        getAuthHeaders()
      );
      
      let filteredEntries: Entry[] = response.data || [];
      
      if (selectedDate && response.data && response.data.length > 0) {
        const normalizedSelectedDate = normalizeDate(selectedDate);
        filteredEntries = response.data.filter((entry: Entry) => {
          if (!entry.data) return false;
          const normalizedEntryDate = normalizeDate(entry.data);
          return normalizedEntryDate === normalizedSelectedDate;
        });
      }
      
      setEntries(filteredEntries);
    } catch (error) {
      console.error('Erro ao buscar anotações:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEntry = async (entryData: { conteudo: string; data: string; marcacoes: string[] }) => {
    try {
      const response = await axios.post(
        'http://localhost:3000/entry',
        entryData,
        getAuthHeaders()
      );
      
      const newEntry: Entry = response.data;
      
      const normalizedEntryDate = normalizeDate(newEntry.data);
      const normalizedSelectedDate = normalizeDate(selectedDate);
      
      if (normalizedEntryDate === normalizedSelectedDate) {
        setEntries(prevEntries => [newEntry, ...prevEntries]);
      }
      
      setShowForm(false);
      await fetchEntries();
    } catch (error: any) {
      console.error('Erro ao criar anotação:', error);
      let errorMessage = 'Erro ao criar anotação';
      
      if (error.response) {
        if (error.response.data?.message) {
          const message = error.response.data.message;
          errorMessage = Array.isArray(message) ? message.join(', ') : message;
        } else if (error.response.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.response.status === 401) {
          errorMessage = 'Sessão expirada. Por favor, faça login novamente.';
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          navigate('/login');
          return;
        }
      } else if (error.request) {
        errorMessage = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
      }
      
      alert(errorMessage);
    }
  };

  const handleUpdateEntry = async (id: number, entryData: { conteudo?: string; data?: string; marcacoes?: string[] }) => {
    try {
      await axios.put(
        `http://localhost:3000/entry/${id}`,
        entryData,
        getAuthHeaders()
      );
      fetchEntries();
    } catch (error) {
      console.error('Erro ao atualizar anotação:', error);
      alert('Erro ao atualizar anotação');
    }
  };

  const handleDeleteEntry = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta anotação?')) {
      return;
    }
    try {
      await axios.delete(
        `http://localhost:3000/entry/${id}`,
        getAuthHeaders()
      );
      fetchEntries();
    } catch (error) {
      console.error('Erro ao excluir anotação:', error);
      alert('Erro ao excluir anotação');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Diário Pessoal</h1>
          <div className={styles.headerActions}>
            <button onClick={toggleTheme} className={styles.themeToggle}>
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <div className={styles.userInfo}>
              <span className={styles.userName}>Olá, {user?.nome || 'Usuário'}!</span>
              <button onClick={handleLogout} className={styles.logoutButton}>
                Sair
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className={styles.content}>
        <div className={styles.sidebar}>
          <div className={styles.dateSelector}>
            <label htmlFor="date-input">Data:</label>
            <input
              id="date-input"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className={styles.dateInput}
            />
          </div>
          <button 
            onClick={() => setShowForm(!showForm)} 
            className={styles.newEntryButton}
          >
            {showForm ? '✕ Cancelar' : '+ Nova Anotação'}
          </button>
        </div>

        <div className={styles.main}>
          {showForm && (
            <EntryForm
              onSubmit={handleCreateEntry}
              onCancel={() => setShowForm(false)}
              defaultDate={selectedDate}
            />
          )}
          
          <EntryList
            entries={entries}
            loading={loading}
            onUpdate={handleUpdateEntry}
            onDelete={handleDeleteEntry}
            formatDateBR={formatDateBR}
          />
        </div>
      </div>
    </div>
  );
}

export default Home;