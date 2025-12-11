import { useState } from "react";
import styles from "./entryForm.module.css";

interface EntryFormProps {
  onSubmit: (data: { conteudo: string; data: string; marcacoes: string[] }) => void;
  onCancel: () => void;
  defaultDate?: string;
  initialData?: { conteudo: string; data: string; marcacoes: string[] };
}

function EntryForm({ onSubmit, onCancel, defaultDate, initialData }: EntryFormProps) {
  const [conteudo, setConteudo] = useState(initialData?.conteudo || '');
  const [data, setData] = useState(initialData?.data || defaultDate || new Date().toISOString().split('T')[0]);
  const [marcacoesInput, setMarcacoesInput] = useState(initialData?.marcacoes?.join(', ') || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const marcacoes = marcacoesInput
      .split(',')
      .map(m => m.trim())
      .filter(m => m.length > 0);
    
    onSubmit({ conteudo, data, marcacoes });
    setConteudo('');
    setMarcacoesInput('');
  };

  return (
    <div className={styles.formCard}>
      <h3 className={styles.formTitle}>{initialData ? 'Editar Anotação' : 'Nova Anotação'}</h3>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="data" className={styles.formLabel}>Data</label>
          <input
            id="data"
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            required
            className={styles.formInput}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="conteudo" className={styles.formLabel}>Conteúdo</label>
          <textarea
            id="conteudo"
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            required
            className={styles.formTextarea}
            placeholder="Escreva sua anotação aqui..."
            rows={8}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="marcacoes" className={styles.formLabel}>Marcações (separadas por vírgula)</label>
          <input
            id="marcacoes"
            type="text"
            value={marcacoesInput}
            onChange={(e) => setMarcacoesInput(e.target.value)}
            className={styles.formInput}
            placeholder="ex: trabalho, pessoal, importante"
          />
        </div>

        <div className={styles.formActions}>
          <button type="button" onClick={onCancel} className={styles.cancelButton}>
            Cancelar
          </button>
          <button type="submit" className={styles.submitButton}>
            {initialData ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EntryForm;
