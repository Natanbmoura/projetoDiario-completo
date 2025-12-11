import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import axios from "axios";
import styles from "./login.module.css";

function Login() {
   const navigate = useNavigate();
   const { theme, toggleTheme } = useTheme();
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
            'http://localhost:3000/user/login',
            {
                email: email,
                senha: password,
            },
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
       
        // Salvar token no localStorage
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Redirecionar para a página principal
        navigate('/home');
    } catch (err: any) {
        if (err.response && err.response.data) {
            const errorMessage = err.response.data.message;
            if (Array.isArray(errorMessage)) {
                setError(errorMessage.join(', '));
            } else {
                setError(errorMessage || 'Email ou senha inválidos.');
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
            
            <h2 className={styles.title}>Meu Diário Pessoal</h2>
            <p className={styles.subtitle}>Entre para acessar suas anotações</p>
            
            <form onSubmit={handleSubmit} className={styles.form}>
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
                        placeholder="Sua senha"
                    />
                </div>

                <button type="submit" className={styles.submitButton}>
                    Entrar
                </button>
            </form>

            <div className={styles.footer}>
                <p className={styles.footerText}>Não tem uma conta?</p>
                <Link to="/cadastro" className={styles.createAccountLink}>
                    Criar Conta
                </Link>
            </div>

            {message && <div className={`${styles.message} ${styles.success}`}>{message}</div>}
            {error && <div className={`${styles.message} ${styles.error}`}>{error}</div>}
        </div>
    </div>
);
}

export default Login;

