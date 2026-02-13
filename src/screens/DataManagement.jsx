import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ScrollView, FlatList, ActivityIndicator,
} from 'react-native';

// ⚠️ Change this URL based on your device:
// Android emulator  → http://10.0.2.2:3000
// iOS simulator     → http://localhost:3000
// Physical device   → http://YOUR_PC_IP_ADDRESS:3000
const API_URL = 'http://10.0.2.2:3000/api/data';

const DataManagement = () => {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const data = await response.json();
      setDataList(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = async () => {
    if (!name || !email) {
      Alert.alert('Error', 'Please fill in Name and Email');
      return;
    }
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Data inserted to database!');
        clearFields();
        fetchData();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network error: ' + error.message);
    }
  };

  const handleUpdate = async () => {
    if (!id || !name || !email) {
      Alert.alert('Error', 'Please fill in all fields including ID');
      return;
    }
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Data updated in database!');
        clearFields();
        fetchData();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Network error: ' + error.message);
    }
  };

  const handleDelete = () => {
    if (!id) {
      Alert.alert('Error', 'Please enter an ID to delete');
      return;
    }
    Alert.alert('Confirm', 'Delete this record from database?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
            const data = await response.json();
            if (response.ok) {
              Alert.alert('Success', 'Data deleted from database!');
              clearFields();
              fetchData();
            } else {
              Alert.alert('Error', data.message);
            }
          } catch (error) {
            Alert.alert('Error', 'Network error: ' + error.message);
          }
        },
      },
    ]);
  };

  const clearFields = () => { setId(''); setName(''); setEmail(''); };

  const loadItem = (item) => {
    setId(item.id.toString());
    setName(item.name);
    setEmail(item.email);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text>Loading from database...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Data Management</Text>

        <Text style={styles.label}>ID (for Update/Delete)</Text>
        <TextInput style={styles.input} placeholder="Enter ID" value={id}
          onChangeText={setId} keyboardType="numeric" />

        <Text style={styles.label}>Name</Text>
        <TextInput style={styles.input} placeholder="Enter name"
          value={name} onChangeText={setName} />

        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="Enter email"
          value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" />

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.insertBtn} onPress={handleInsert}>
            <Text style={styles.btnText}>Insert</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
            <Text style={styles.btnText}>Update</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.btnText}>Delete</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.clearBtn} onPress={clearFields}>
          <Text style={styles.clearText}>Clear Fields</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={styles.title}>Records ({dataList.length})</Text>
          <TouchableOpacity onPress={fetchData}>
            <Text style={{ color: '#2196F3' }}>🔄 Refresh</Text>
          </TouchableOpacity>
        </View>

        {dataList.length === 0 ? (
          <Text style={styles.emptyText}>No records in database</Text>
        ) : (
          <FlatList
            data={dataList}
            scrollEnabled={false}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.listItem} onPress={() => loadItem(item)}>
                <Text style={styles.listId}>ID: {item.id}</Text>
                <Text style={styles.listName}>{item.name}</Text>
                <Text style={styles.listEmail}>{item.email}</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#fff', margin: 16, marginBottom: 0,
    padding: 20, borderRadius: 12, elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 4 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 11, fontSize: 15, marginBottom: 12, backgroundColor: '#fafafa',
  },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  insertBtn: { backgroundColor: '#4CAF50', flex: 1, padding: 13, borderRadius: 8, alignItems: 'center', marginRight: 6 },
  updateBtn: { backgroundColor: '#2196F3', flex: 1, padding: 13, borderRadius: 8, alignItems: 'center', marginHorizontal: 3 },
  deleteBtn: { backgroundColor: '#f44336', flex: 1, padding: 13, borderRadius: 8, alignItems: 'center', marginLeft: 6 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  clearBtn: { marginTop: 10, padding: 11, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  clearText: { color: '#888', fontSize: 14 },
  listItem: {
    padding: 12, backgroundColor: '#f9f9f9', borderRadius: 8,
    marginBottom: 8, borderWidth: 1, borderColor: '#eee',
  },
  listId: { fontSize: 11, color: '#999', marginBottom: 2 },
  listName: { fontSize: 15, fontWeight: '600', color: '#333' },
  listEmail: { fontSize: 13, color: '#666' },
  emptyText: { textAlign: 'center', color: '#aaa', paddingVertical: 20, fontStyle: 'italic' },
});

export default DataManagement;