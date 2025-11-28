import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const defaultSteps = [{ label: 'Company\nInfo Form' }, { label: 'Verification\nStatus' }];

export default function StepHeader({
  currentStep = 1,
  steps = defaultSteps,
  stepType = 'numeric', // 'numeric', 'alphabetic', or 'custom'
}) {
  const getStepIndicator = (index, stepType, customIndicators) => {
    switch (stepType) {
      case 'alphabetic':
        return String.fromCharCode(65 + index); // A, B, C, D...
      case 'custom':
        return customIndicators && customIndicators[index]
          ? customIndicators[index]
          : (index + 1).toString();
      case 'numeric':
      default:
        return (index + 1).toString();
    }
  };

  return (
    <ScrollView horizontal contentContainerStyle={styles.container}>
      {steps.map((step, idx) => {
        const stepNum = idx + 1;
        const isActive = currentStep === stepNum;
        const stepIndicator = getStepIndicator(idx, stepType, step.customIndicator);

        return (
          <View key={idx} style={styles.stepContainer}>
            <View style={[styles.circle, isActive ? styles.activeCircle : styles.inactiveCircle]}>
              <Text style={[styles.stepNumber, isActive ? styles.activeText : styles.inactiveText]}>
                {stepIndicator}
              </Text>
            </View>
            <Text
              style={[styles.label, isActive ? styles.activeLabel : styles.inactiveLabel]}
              numberOfLines={2}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  stepContainer: {
    alignItems: 'center',
    marginHorizontal: 30,
  },
  circle: {
    width: 34,
    height: 34,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  activeCircle: {
    borderColor: '#00B1FF',
  },
  inactiveCircle: {
    borderColor: '#bdbdbd',
  },
  stepNumber: {
    fontSize: 20,
    fontWeight: '600',
  },
  activeText: {
    color: '#00B1FF',
  },
  inactiveText: {
    color: '#888',
  },
  label: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 15,
  },
  activeLabel: {
    color: '#00B1FF',
    fontWeight: '500',
  },
  inactiveLabel: {
    color: '#6e6e6e',
  },
});
