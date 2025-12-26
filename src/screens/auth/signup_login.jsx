import React, { useState } from 'react';
import {
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';


import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import {
  responsiveFontSize,
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import PublicAPI from '../../api/publicAPI';
import { Images } from '../../constants/assetsImports';


export default function SignUp_Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState('');

  const navigation = useNavigation();

  const handle_forgotpass = async () => {
    console.log('clicked');
    // navigation.navigate('Forgetpass');
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  //======================================================================

  const handlePasswordChange = text => {
    setPassword(text);
  };
  const loginUser = async () => {
    try {
      const response = await PublicAPI.post('/user/login', {
        email: email,
        password: password,
        userType: 'commonUser',
      });

      // Extract JWT token and ID from response data
      const jwt = response.data.jwt;
      const id = response.data.id;

      // Store JWT token and ID in AsyncStorage
      await AsyncStorage.setItem('jwt', jwt);
      await AsyncStorage.setItem('id', id.toString());

      // Log stored values for verification
      const storedJwt = await AsyncStorage.getItem('jwt');
      const storedId = await AsyncStorage.getItem('userId');

      console.log('Stored JWT token:', storedJwt);
      console.log('Stored ID:', storedId);

      Alert.alert('Login Successful');
      console.log('Login successful:', response.data);
      navigation.navigate('Tabbar');

      // Handle response as needed
    } catch (error) {
      Alert.alert(error);
      console.log('Login failed:', error);
      // Handle error as needed
    }
  };

  //  email verification code

  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       // Retrieve the verification code from AsyncStorage
  //       const code = await AsyncStorage.getItem('code');
  //       console.log('Retrieved Verification Code from AsyncStorage:', code);
  //       await new Promise(resolve => setTimeout(resolve, 1000));

  //       // Make the request using the retrieved code
  //       const response = await PublicAPI.get(`/user/verifyUser?code=${code}`);

  //       // Access the verification code from the response data
  //       const verificationCode = response.data.verificationCode;

  //       console.log('Response:', response.data);
  //       console.log('Verification Code:', verificationCode);
  //     } catch (error) {
  //       console.log('Error fetching data:', error);
  //     }
  //   };

  //   fetchData();
  // }, []);

  //=======================================================================

  const handleLogin = () => {
    const emailRegex = /\S+@\S+\.\S+/; // Regex pattern for a basic email format check
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/; // Regex pattern to check password length (at least 6 characters)

    if (!emailRegex.test(email.trim())) {
      alert('Please enter a valid email address');
      return;
    } else if (!passwordRegex.test(password.trim())) {
      alert('Password contains "0-9, A-Z, a-z, @-$"');
      return;
    } else if (password.trim().length < 8) {
      alert('password length at least 8 characters');
    } else {
      // handleLoginAuth();
      navigation.navigate('Tabbar');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <View style={styles.headerContainer}>
          <Image
            style={{
              height: responsiveHeight(25),
              width: responsiveWidth(41),
              alignSelf: 'center',
            }}
            source={Images.FH_logos}
          />
          {/* <Text style={styles.header}>Login</Text> */}
        </View>
        <View
          style={{
            height: responsiveHeight(8),
            width: responsiveWidth(85),
            marginBottom: responsiveHeight(2),
            justifyContent: 'center',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Image
            style={{ height: responsiveHeight(7), width: responsiveWidth(85) }}
            source={Images.Film_hook}
            resizeMode="stretch"
          />
        </View>

        <View style={styles.boxContent}>
          {/* <MaterialDesignIcons name="envelope" size={responsiveFontSize(5)} color="gray" style={styles.icon} /> */}
          <ImageBackground
            style={styles.inputContainer}
            source={Images.newBoxImage}
            resizeMode="stretch"
          >
            <TextInput
              placeholder="Email Address"
              value={email}
              onChangeText={text => setEmail(text)}
              style={styles.input}
              placeholderTextColor="black"
              // placeholderTextColor={'black'}
              keyboardType="email-address"
              autoCapitalize="none"
            //onLongPress={handlePaste}
            />
          </ImageBackground>
        </View>
        <View style={styles.boxContent}>
          <ImageBackground
            style={styles.inputContainer}
            source={Images.newBoxImage}
            resizeMode="stretch"
          >
            {/* <MaterialDesignIcons name="lock" size={20} color="gray" style={styles.icon} /> */}

            {/* <TextInput
              placeholder="Password"
              value={password}
              onChangeText={(text) => setPassword(text)}
              secureTextEntry={!showPassword}
              style={styles.input}
            /> */}
            <TextInput
              placeholder="Password"
              value={password}
              placeholderTextColor="black"
              onChangeText={handlePasswordChange}
              secureTextEntry={!showPassword}
              style={styles.input}
            />

            <TouchableOpacity
              onPress={toggleShowPassword}
              style={{
                position: 'absolute',
                right: responsiveWidth(6),
                height: responsiveHeight(2.8),
                width: responsiveWidth(7),
              }}
            >
              {showPassword ? (
                <Image
                  source={Images.password_eye_show}
                  style={{ width: '100%', height: '100%' }}
                />
              ) : (
                <Image source={Images.eye} style={{ width: '100%', height: '100%' }} />
              )}
            </TouchableOpacity>
          </ImageBackground>
        </View>

        <TouchableOpacity style={styles.forgotPasswordButton} onPress={handle_forgotpass}>
          <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.loginButton} onPress={loginUser}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', top: responsiveHeight(20) }}>
          <Text style={styles.signupTopic}>I don't have an account?/</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('SignUpOne')}
            style={styles.IndustryButton}
          >
            <Text style={styles.signUpButtonText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%',
  },
  boxContent: {
    height: responsiveHeight(8),
    width: responsiveWidth(85.1),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveHeight(2),
    borderRadius: responsiveWidth(3.2),
    borderWidth: responsiveWidth(0.3),
    color: 'black',
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: responsiveHeight(8.4),
    width: responsiveWidth(86.7),
    margin: responsiveHeight(1),
    color: 'black',
    resizeMode: 'cover',
  },

  formContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: responsiveWidth(5),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: responsiveHeight(3),
  },
  forgotPasswordButton: {
    bottom: responsiveHeight(1),

    left: responsiveWidth(22),
  },
  headerContainer: {
    height: responsiveHeight(25),
    width: responsiveWidth(35),
    bottom: responsiveHeight(1),
  },
  input: {
    height: responsiveHeight(5.6),
    borderColor: 'black',
    width: '93%',
    fontSize: responsiveFontSize(2),
    color: 'black',
    fontWeight: '500',
  },

  forgotPasswordText: {
    color: 'blue',
    fontSize: responsiveFontSize(2.1),
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: 'black',
    borderRadius: responsiveWidth(2),
    justifyContent: 'center',
    alignItems: 'center',
    top: responsiveHeight(8),
    marginTop: responsiveHeight(2),
    width: responsiveWidth(36),
    height: responsiveHeight(6),
  },
  loginButtonText: {
    color: 'white',
    fontSize: responsiveFontSize(2.3),
    fontWeight: '800',
  },
  signUpButtonText: {
    color: 'blue',
    fontSize: responsiveFontSize(2.1),
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  signupTopic: {
    color: 'black',
    fontSize: responsiveFontSize(2.1),
    fontWeight: 'bold',
  },
});
