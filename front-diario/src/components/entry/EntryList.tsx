import { useState } from "react";
import styles from "./entryList.module.css";
import formStyles from "./entryForm.module.css";


interface Entry {
  id: number;
  conteudo: string;
  data: string;
  marcacoes: string[];
  criadoEm: string;
  atualizadoEm: string;
}

interface EntryListProps {
  entries: Entry[];
  loading: boolean;
  onUpdate: (id: number, data: { conteudo?: string; data?: string; marcacoes?: string[] }) => void;
  onDelete: (id: number) => void;
}

function EntryList({ entries, loading, onUpdate, onDelete }: EntryListProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<{ conteudo: string; data: string; marcacoes: string[] } | null>(null);

  const handleEdit = (entry: Entry) => {
    setEditingId(entry.id);
    setEditData({
      conteudo: entry.conteudo,
      data: entry.data.split('T')[0],
      marcacoes: entry.marcacoes || [],
    });
  };

  const handleSave = (id: number) => {
    if (editData) {
      onUpdate(id, editData);
      setEditingId(null);
      setEditData(null);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData(null);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const datePart = dateString.split('T')[0];
    const [year, month, day] = datePart.split('-');
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Carregando anotações...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <p>Nenhuma anotação encontrada para esta data.</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {entries.map((entry) => (
        <div key={entry.id} className={styles.card}>
          {editingId === entry.id ? (
            <div className={styles.editForm}>
              <div className={formStyles.formGroup}>
                <label className={formStyles.formLabel}>Data</label>
                <input
                  type="date"
                  value={editData?.data || ''}
                  onChange={(e) => setEditData({ ...editData!, data: e.target.value })}
                  className={formStyles.formInput}
                />
              </div>
              <div className={formStyles.formGroup}>
                <label className={formStyles.formLabel}>Conteúdo</label>
                <textarea
                  value={editData?.conteudo || ''}
                  onChange={(e) => setEditData({ ...editData!, conteudo: e.target.value })}
                  className={formStyles.formTextarea}
                  rows={6}
                />
              </div>
              <div className={formStyles.formGroup}>
                <label className={formStyles.formLabel}>Marcações</label>
                <input
                  type="text"
                  value={editData?.marcacoes?.join(', ') || ''}
                  onChange={(e) => setEditData({
                    ...editData!,
                    marcacoes: e.target.value.split(',').map(m => m.trim()).filter(m => m.length > 0)
                  })}
                  className={formStyles.formInput}
                  placeholder="ex: trabalho, pessoal"
                />
              </div>
              <div className={styles.actions}>
                <button onClick={handleCancel} className={formStyles.cancelButton}>Cancelar</button>
                <button onClick={() => handleSave(entry.id)} className={formStyles.submitButton}>Salvar</button>
              </div>
            </div>
          ) : (
            <>
              <div className={styles.header}>
                <div className={styles.date}>{formatDate(entry.data)}</div>
                <div className={styles.actions}>
                  <button onClick={() => handleEdit(entry)} className={styles.editButton}>Editar</button>
                  <button onClick={() => onDelete(entry.id)} className={styles.deleteButton}>Excluir</button>
                </div>
              </div>
              <div className={styles.content}>{entry.conteudo}</div>
              {entry.marcacoes && entry.marcacoes.length > 0 && (
                <div className={styles.tags}>
                  {entry.marcacoes.map((tag, index) => (
                    <span key={index} className={styles.tag}>#{tag}</span>
                  ))}
                </div>
              )}
              <div className={styles.footer}>
                <span className={styles.time}>
                  Criado em {new Date(entry.criadoEm).toLocaleString('pt-BR')}
                </span>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default EntryList;