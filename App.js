import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import Home from './src/screens/Home';

const initializeDatabase = async (db) => {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS gastos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        descricao TEXT NOT NULL,
        valor REAL NOT NULL,
        categoria TEXT
      );
    `);
    console.log('Banco de dados "EconomizaAí" pronto!');
  } catch (error) {
    console.log('Erro ao iniciar banco:', error);
  }
};

export default function App() {
  return (
    <SQLiteProvider databaseName="economizaai.db" onInit={initializeDatabase}>
      <StatusBar style="light" backgroundColor="#6200EE" />
      <Home />
    </SQLiteProvider>
  );
}