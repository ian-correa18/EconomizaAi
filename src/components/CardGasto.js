import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CardGasto({ gasto, onDelete }) {
  // Formata o número para R$
  const valorFormatado = gasto.valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.descricao}>{gasto.descricao}</Text>
        <Text style={styles.categoria}>{gasto.categoria || 'Geral'}</Text>
      </View>
      
      <View style={styles.valores}>
        <Text style={styles.valor}>{valorFormatado}</Text>
        <TouchableOpacity onPress={() => onDelete(gasto.id)}>
          <Ionicons name="trash" size={20} color="#FF5252" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2, // Sombra no Android
  },
  info: {
    flex: 1,
  },
  descricao: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  categoria: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  valores: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15, // Espaço entre o valor e a lixeira
  },
  valor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200EE',
  },
});