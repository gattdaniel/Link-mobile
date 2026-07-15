import { Controller, useForm } from "react-hook-form";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import departements from "../components/Data";
import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import Toast from "react-native-toast-message";

const { width } = Dimensions.get("window");

export default function FormSignUp({ navigation }) {
  const [modal, setModal] = useState(false);
  const { register, user } = useAuth();
  const { control, handleSubmit } = useForm();

  useEffect(() => {
    if (user) {
      navigation.replace("Home");
    }
  }, [user]);

  const onSubmit = async (data) => {
    try {
      await register(data);
      Toast.show({
        type: "success",
        text1: "Compte créé avec succès 🎉",
      });
      navigation.navigate("AppTabs");
    } catch (e) {
      Toast.show({
        type: "error",
        text1: "Erreur",
        text2: e.message,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={50}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={style.container}>
          <View style={style.container1}>
            <Image
              source={require("../assets/images/inscrip.png")}
              style={style.images}
            />
            <Text style={style.connect}>Rejoindre IUTify</Text>

            <View style={style.loginRow}>
              <Text style={{ color: "white" }}>
                pas de deja un compte?
              </Text>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={style.loginText}>Connectez-vous</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={style.container2}></View>

          <View style={style.form}>
            <View style={style.inputs}>
              {/* Nom */}
              <Controller
                control={control}
                name="name"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Nom</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="nom complet..."
                      style={style.input}
                    />
                  </View>
                )}
              />

              {/* Prénom */}
              <Controller
                control={control}
                name="prenom"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Prénom</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="prenom complet..."
                      style={style.input}
                    />
                  </View>
                )}
              />

              {/* Matricule */}
              <Controller
                control={control}
                name="matricule"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Matricule</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="matricule..."
                      style={style.input}
                    />
                  </View>
                )}
              />

              {/* Email */}
              <Controller
                control={control}
                name="email"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Email</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="email..."
                      style={style.input}
                    />
                  </View>
                )}
              />

              {/* Password */}
              <Controller
                control={control}
                name="password"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Password</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="password..."
                      secureTextEntry
                      style={style.input}
                    />
                  </View>
                )}
              />

              {/* Département */}
              <Controller
                control={control}
                name="departement"
                rules={{ required: true }}
                render={({ field }) => (
                  <View style={style.field}>
                    <Text>Département</Text>
                    <TouchableOpacity
                      onPress={() => setModal(true)}
                      style={style.input}
                    >
                      <Text>
                        {field.value || "Choisir un département"}
                      </Text>
                    </TouchableOpacity>

                    <Modal visible={modal} transparent animationType="slide">
                      <View style={style.modalOverlay}>
                        <View style={style.modalContent}>
                          <TouchableOpacity
                            onPress={() => setModal(false)}
                            style={style.closeBtn}
                          >
                            <Text style={{ fontSize: 18 }}>✕</Text>
                          </TouchableOpacity>

                          <FlatList
                            data={departements}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                              <TouchableOpacity
                                onPress={() => {
                                  field.onChange(item);
                                  setModal(false);
                                }}
                                style={style.deptItem}
                              >
                                <Text>{item}</Text>
                              </TouchableOpacity>
                            )}
                          />
                        </View>
                      </View>
                    </Modal>
                  </View>
                )}
              />

              {/* Numéro */}
              <Controller
                control={control}
                name="number"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <View style={style.field}>
                    <Text>Numéro</Text>
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      placeholder="numero..."
                      style={style.input}
                    />
                  </View>
                )}
              />

              <TouchableOpacity
                onPress={handleSubmit(onSubmit)}
                style={style.button}
              >
                <Text style={style.buttonText}>S'inscrire</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const style = StyleSheet.create({
  container: { flex: 1 },
  container1: { backgroundColor: "#0b525b" },
  container2: { backgroundColor: "#f0f4f8", padding: 20 },

  images: {
    width: "100%",
    height: 300,
  },

  connect: {
    position: "absolute",
    top: 30,
    left: 20,
    right: 20,
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
    textAlign: "center",
  },

  loginRow: {
    position: "absolute",
    top: 100,
    alignSelf:"center",
    flexDirection: "row",
    gap: 6,
  },

  loginText: {
    color: "#4EA8FF",
    fontWeight: "600",
  },

  form: {
    marginTop: -180,
    alignSelf: "center",
    width: width * 0.92,
    backgroundColor: "#f0f4f8",
    borderRadius: 20,
    padding: 20,
    elevation: 10,
  },

  inputs: {
    alignItems: "center",
  },

  field: {
    width: "100%",
    marginBottom: 6,
  },

  input: {
    width: "100%",
    height: 42,
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "black",
    paddingHorizontal: 10,
    justifyContent: "center",
  },

  button: {
    width: "100%",
    height: 42,
    marginTop: 35,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#2D6CDF",
  },

  buttonText: {
    color: "white",
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modalContent: {
    width: "90%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
  },

  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 6,
  },

  deptItem: {
    padding: 10,
    borderBottomWidth: 1,
  },
});