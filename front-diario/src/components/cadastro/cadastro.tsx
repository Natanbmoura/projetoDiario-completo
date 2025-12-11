import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import axios from "axios";
import styles from "./cadastro.module.css";

function Cadastro() {
   const navigate = useNavigate();
   const { theme, toggleTheme } = useTheme();
   const [nome, setNome] = useState('');
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [message, setMessage] = useState('');
   const [error, setError] = useState('');

   const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
        const response = await axios.post(
            'http://localhost:3000/user/cadastro',
            {
                email: email,
                nome: nome,
                senha: password,
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
       
        setMessage(`Usuário ${response.data.email || nome} cadastrado com sucesso!`);
        setNome('');
        setEmail('');
        setPassword('');
        
        // Redirecionar para login após 2 segundos
        setTimeout(() => {
            navigate('/login');
        }, 2000);
    } catch (err: any) {
        if (err.response && err.response.data) {
            const errorMessage = err.response.data.message;
            if (Array.isArray(errorMessage)) {
                setError(errorMessage.join(', '));
            } else {
                setError(errorMessage || 'Erro desconhecido.');
            }
        } else {
            setError('Não foi possível conectar ao servidor.');
        }
    }
};

return (
    <div className={styles.container}>
        <button onClick={toggleTheme} className={styles.themeToggle}>
            {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
        <div className={styles.card}>
            
            <h2 className={styles.title}>Criar Conta</h2>
            <p className={styles.subtitle}>Crie sua conta para começar a escrever.</p>
            
            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                    <label htmlFor="nome" className={styles.formLabel}>Nome</label>
                    <input
                        id="nome"
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required
                        className={styles.formInput}
                        placeholder="Seu nome completo"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.formLabel}>Email</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className={styles.formInput}
                        placeholder="seu@email.com"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="password" className={styles.formLabel}>Senha</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                        className={styles.formInput}
                        placeholder="Mínimo 6 caracteres"
                    />
                </div>

                <button type="submit" className={styles.submitButton}>
                    Cadastrar
                </button>
            </form>

            <div className={styles.footer}>
                <p className={styles.footerText}>Já tem uma conta?</p>
                <Link to="/login" className={styles.loginLink}>
                    Fazer Login
                </Link>
            </div>

            {message && <div className={`${styles.message} ${styles.success}`}>{message}</div>}
            {error && <div className={`${styles.message} ${styles.error}`}>{error}</div>}
        </div>
    </div>
);
}

export default Cadastro;
