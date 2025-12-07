import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard, ScrollView,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import CardGasto from '../components/CardGasto';

// Adicionamos a opção "Todas" no início
const CATEGORIAS = [
  { id: 'Todas', icon: 'infinite', label: 'Todas' },
  { id: 'Geral', icon: 'apps-outline', label: 'Geral' },
  { id: 'Alimentação', icon: 'fast-food-outline', label: 'Comida' },
  { id: 'Transporte', icon: 'bus-outline', label: 'Transp.' },
  { id: 'Casa', icon: 'home-outline', label: 'Casa' },
  { id: 'Lazer', icon: 'game-controller-outline', label: 'Lazer' },
  { id: 'Saúde', icon: 'medkit-outline', label: 'Saúde' },
];

export default function Home() {
  const db = useSQLiteContext();
  
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('Todas'); // Começa vendo TUDO
  const [listaGastos, setListaGastos] = useState([]);
  const [total, setTotal] = useState(0);

  // O useEffect roda sempre que a categoria mudar
  useEffect(() => {
    carregarDados();
  }, [categoriaSelecionada]);

  const carregarDados = async () => {
    try {
      let queryGastos = 'SELECT * FROM gastos ORDER BY id DESC';
      let queryTotal = 'SELECT SUM(valor) as total FROM gastos';
      let params = [];

      // Se NÃO for "Todas", filtra pela categoria
      if (categoriaSelecionada !== 'Todas') {
        queryGastos = 'SELECT * FROM gastos WHERE categoria = ? ORDER BY id DESC';
        queryTotal = 'SELECT SUM(valor) as total FROM gastos WHERE categoria = ?';
        params = [categoriaSelecionada];
      }

      const resultadoLista = await db.getAllAsync(queryGastos, params);
      setListaGastos(resultadoLista);

      const resultadoTotal = await db.getFirstAsync(queryTotal, params);
      setTotal(resultadoTotal?.total || 0);
      
    } catch (error) {
      console.error("Erro ao carregar:", error);
    }
  };

  const adicionarGasto = async () => {
    if (!descricao || !valor) {
      Alert.alert("Atenção", "Preencha a descrição e o valor.");
      return;
    }

    // Bloqueia salvar se estiver na aba "Todas"
    if (categoriaSelecionada === 'Todas') {
      Alert.alert("Ops!", "Selecione uma categoria específica (ex: Comida) para adicionar o gasto.");
      return;
    }

    const valorFloat = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorFloat)) {
      Alert.alert("Erro", "Valor inválido.");
      return;
    }

    try {
      await db.runAsync(
        'INSERT INTO gastos (descricao, valor, categoria) VALUES (?, ?, ?)',
        [descricao, valorFloat, categoriaSelecionada]
      );
      
      setDescricao('');
      setValor('');
      Keyboard.dismiss();
      await carregarDados(); // Atualiza a lista
      
    } catch (error) {
      console.error("Erro ao salvar:", error);
    }
  };

  const excluirGasto = (id) => {
    Alert.alert("Excluir", "Apagar este gasto?", [
      { text: "Cancelar" },
      { text: "Sim", onPress: async () => {
          await db.runAsync('DELETE FROM gastos WHERE id = ?', [id]);
          await carregarDados();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {categoriaSelecionada === 'Todas' ? 'Total Gasto (Geral)' : `Total em ${categoriaSelecionada}`}
        </Text>
        <Text style={styles.headerValue}>
          {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputRow}>
          <TextInput 
            style={[styles.input, { flex: 2 }]} 
            placeholder="Descrição" 
            value={descricao}
            onChangeText={setDescricao}
          />
          <TextInput 
            style={[styles.input, { flex: 1 }]} 
            placeholder="R$ 0,00" 
            value={valor}
            onChangeText={setValor}
            keyboardType="numeric" 
          />
        </View>

        <View style={styles.catContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {CATEGORIAS.map((cat) => (
              <TouchableOpacity 
                key={cat.id} 
                style={[
                  styles.catButton, 
                  categoriaSelecionada === cat.id && styles.catButtonSelected
                ]}
                onPress={() => setCategoriaSelecionada(cat.id)}
              >
                <Ionicons 
                  name={cat.icon} 
                  size={20} 
                  color={categoriaSelecionada === cat.id ? '#FFF' : '#666'} 
                />
                <Text style={[
                  styles.catText, 
                  categoriaSelecionada === cat.id && styles.catTextSelected
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity 
          style={[styles.btnAdd, categoriaSelecionada === 'Todas' && styles.btnAddDisabled]} 
          onPress={adicionarGasto}
        >
          <Text style={styles.btnAddText}>
            {categoriaSelecionada === 'Todas' ? 'SELECIONE UMA CATEGORIA' : 'ADICIONAR GASTO'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList 
        data={listaGastos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <CardGasto gasto={item} onDelete={excluirGasto} />
        )}
        contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 20 }}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum gasto encontrado nesta categoria.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: {
    backgroundColor: '#6200EE', paddingTop: 60, paddingBottom: 20, alignItems: 'center',
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20, elevation: 5
  },
  headerTitle: { color: '#E0E0E0', fontSize: 16 },
  headerValue: { color: '#FFF', fontSize: 36, fontWeight: 'bold' },
  
  formContainer: { padding: 20 },
  inputRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, fontSize: 16, elevation: 1 },
  
  catContainer: { marginBottom: 15 },
  catButton: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#E0E0E0', 
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, marginRight: 10 
  },
  catButtonSelected: { backgroundColor: '#6200EE' },
  catText: { marginLeft: 5, color: '#666', fontWeight: '500' },
  catTextSelected: { color: '#FFF' },

  btnAdd: {
    backgroundColor: '#03DAC6', borderRadius: 8, padding: 15,
    alignItems: 'center', elevation: 2
  },
  btnAddDisabled: { backgroundColor: '#ccc' }, // Estilo quando está desativado
  btnAddText: { fontSize: 16, color: '#000', fontWeight: 'bold' },
  
  empty: { textAlign: 'center', color: '#999', marginTop: 40 }
});