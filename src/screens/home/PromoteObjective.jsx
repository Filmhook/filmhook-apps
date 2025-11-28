import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
export const promoteObjectives = [
  {
    key: 'Solo Proprietorship',
    label: 'Solo Proprietorship',
    description:
      'Sole Proprietorship (sometimes written “Solo Proprietorship”) is the simplest type of business, owned and managed by one individual only.',
  },
  {
    key: 'Partnership',
    label: 'Partnership',
    description:
      'A Partnership = A business owned and managed by two or more people who share profits, losses, and responsibilities.',
  },
  {
    key: 'Corporation',
    label: 'Corporation',
    description:
      'A Corporation = A business that exists as an independent legal entity, owned by shareholders, managed by directors, with limited liability for its owners.',
  },
  {
    key: 'Individual',
    label: 'Individual',
    description:
      'An Individual = A single person acting independently, not representing a company or partnership.',
  },
];

const PromoteObjective = ({ navigation }) => {
  const [selectedObjective, setSelectedObjective] = useState(null);

  const handleNext = () => {
    if (selectedObjective) {
      const selectedItem = promoteObjectives.find(objective => objective.key === selectedObjective);
      navigation.navigate('DemoPromote', { selectedObjective: selectedItem });
    }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff', padding: 10 }}>
      <Text style={styles.label}>Promotion Content by Business Type</Text>
      <Text style={styles.subLabel}>
        creating different marketing/promotion materials depending on the type of business (for
        example: Solo Proprietorship, Partnership, Corporate, Individual). Instead of using one
        general promotion, you customize the message so it matches the business model, audience, and
        goals.
      </Text>

      {promoteObjectives.map(objective => (
        <View key={objective.key} style={{ marginBottom: 8 }}>
          <TouchableOpacity
            style={[
              styles.optionContainer,
              selectedObjective === objective.key && styles.selectedOption,
            ]}
            onPress={() => setSelectedObjective(objective.key)}
          >
            <View style={styles.radioCircle}>
              {selectedObjective === objective.key && <View style={styles.selectedRb} />}
            </View>
            <Text style={styles.optionTitle}>{objective.label}</Text>
          </TouchableOpacity>
          <Text style={styles.optionDescription}>{objective.description}</Text>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.button, !selectedObjective && { backgroundColor: '#aaa' }]}
        disabled={!selectedObjective}
        onPress={handleNext}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  label: {
    fontWeight: 'bold',
    // marginTop: 2,
    color: 'black',
    fontSize: 19,
  },
  subLabel: {
    marginTop: 4,
    marginBottom: 10,
    fontSize: 12,
    color: '#444',
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 14,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 10,
    backgroundColor: 'lightgray',
  },
  selectedOption: {
    borderColor: '#4285f4',
    backgroundColor: '#e6f0ff',
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#666',
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedRb: {
    height: 14,
    width: 14,
    borderRadius: 7,
    backgroundColor: '#4285f4',
  },
  optionTitle: {
    fontWeight: '500',
    color: 'black',
    fontSize: 18,
  },
  optionDescription: {
    color: '#666',
    fontSize: 14,
    marginTop: 4,
  },
  button: {
    backgroundColor: '#00A2E8',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PromoteObjective;
