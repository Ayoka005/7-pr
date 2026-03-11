import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

export default function App() {
  const [screen, setScreen] = useState('auth'); // auth, courses, details, admin
  const [mode, setMode] = useState('login'); // login / register

  const [users, setUsers] = useState([
    {
      id: '1',
      fullName: 'Админ Системы',
      email: 'admin@test.com',
      password: '123456',
      role: 'Администратор',
      phone: '+7 700 000 00 01',
    },
    {
      id: '2',
      fullName: 'Айжан Омарова',
      email: 'teacher@test.com',
      password: '123456',
      role: 'Преподаватель',
      phone: '+7 700 000 00 02',
    },
    {
      id: '3',
      fullName: 'Ернар Сейтхан',
      email: 'student@test.com',
      password: '123456',
      role: 'Студент',
      phone: '+7 700 000 00 03',
    },
  ]);

  const [courses, setCourses] = useState([
    {
      id: '101',
      title: 'Основы React Native',
      section: 'Мобильная разработка',
      lessons: '12',
      teacher: 'Айжан Омарова',
      description: 'Введение в React Native, компоненты, стили и навигация.',
      archived: false,
    },
    {
      id: '102',
      title: 'Базы данных в мобильных приложениях',
      section: 'Backend / Data',
      lessons: '8',
      teacher: 'Айжан Омарова',
      description: 'SQLite, локальное хранилище, CRUD-операции и модели данных.',
      archived: false,
    },
    {
      id: '103',
      title: 'UX/UI для образовательных систем',
      section: 'Дизайн',
      lessons: '10',
      teacher: 'Админ Системы',
      description: 'Проектирование удобного интерфейса для LMS-платформ.',
      archived: true,
    },
  ]);

  const [currentUser, setCurrentUser] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [search, setSearch] = useState('');

  // auth form
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Студент');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // course form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSection, setCourseSection] = useState('');
  const [courseLessons, setCourseLessons] = useState('');
  const [courseDescription, setCourseDescription] = useState('');

  const filteredCourses = useMemo(() => {
    return courses.filter((item) =>
      item.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [courses, search]);

  const resetAuthForm = () => {
    setFullName('');
    setPhone('');
    setRole('Студент');
    setEmail('');
    setPassword('');
  };

  const handleRegister = () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !phone.trim()) {
      Alert.alert('Ошибка', 'Заполни ФИО, телефон, email и пароль');
      return;
    }

    const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      Alert.alert('Ошибка', 'Пользователь с таким email уже существует');
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      fullName: fullName.trim(),
      email: email.trim(),
      password: password.trim(),
      role,
      phone: phone.trim(),
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    resetAuthForm();
    setScreen('courses');
  };

  const handleLogin = () => {
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!user) {
      Alert.alert('Ошибка', 'Неверный email или пароль');
      return;
    }

    setCurrentUser(user);
    setScreen('courses');
  };

  const logout = () => {
    setCurrentUser(null);
    setEmail('');
    setPassword('');
    setScreen('auth');
  };

  const canManageCourses =
    currentUser?.role === 'Администратор' || currentUser?.role === 'Преподаватель';

  const addCourse = () => {
    if (!courseTitle.trim() || !courseSection.trim() || !courseLessons.trim()) {
      Alert.alert('Ошибка', 'Заполни название, секцию и количество уроков');
      return;
    }

    const newCourse = {
      id: Date.now().toString(),
      title: courseTitle.trim(),
      section: courseSection.trim(),
      lessons: courseLessons.trim(),
      teacher: currentUser?.fullName || 'Неизвестно',
      description: courseDescription.trim() || 'Описание отсутствует',
      archived: false,
    };

    setCourses((prev) => [newCourse, ...prev]);
    setCourseTitle('');
    setCourseSection('');
    setCourseLessons('');
    setCourseDescription('');
  };

  const deleteCourse = (id) => {
    Alert.alert('Удаление', 'Удалить курс?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          setCourses((prev) => prev.filter((item) => item.id !== id));
          if (selectedCourse?.id === id) {
            setSelectedCourse(null);
            setScreen('courses');
          }
        },
      },
    ]);
  };

  const toggleArchiveCourse = (id) => {
    setCourses((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, archived: !item.archived } : item
      )
    );
  };

  const openDetails = (course) => {
    setSelectedCourse(course);
    setScreen('details');
  };

  const renderCourse = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => openDetails(item)}
      activeOpacity={0.85}
    >
      <Text style={styles.courseTitle}>
        {item.archived ? '📦 ' : '📘 '} {item.title}
      </Text>
      <Text style={styles.cardText}>Секция: {item.section}</Text>
      <Text style={styles.cardText}>Уроков: {item.lessons}</Text>
      <Text style={styles.cardText}>Преподаватель: {item.teacher}</Text>

      {canManageCourses && (
        <View style={styles.cardButtons}>
          <TouchableOpacity
            style={[styles.smallButton, styles.archiveButton]}
            onPress={() => toggleArchiveCourse(item.id)}
          >
            <Text style={styles.smallButtonText}>
              {item.archived ? 'Разархивировать' : 'Архив'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.smallButton, styles.deleteButton]}
            onPress={() => deleteCourse(item.id)}
          >
            <Text style={styles.smallButtonText}>Удалить</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );

  if (screen === 'auth') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.mainTitle}>LMS System</Text>
          <Text style={styles.subTitle}>
            Учебный Snack-прототип по Практической работе №7
          </Text>

          <View style={styles.switchRow}>
            <TouchableOpacity
              style={[styles.switchButton, mode === 'login' && styles.switchActive]}
              onPress={() => setMode('login')}
            >
              <Text
                style={[styles.switchText, mode === 'login' && styles.switchTextActive]}
              >
                Вход
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.switchButton, mode === 'register' && styles.switchActive]}
              onPress={() => setMode('register')}
            >
              <Text
                style={[styles.switchText, mode === 'register' && styles.switchTextActive]}
              >
                Регистрация
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'register' && (
            <>
              <TextInput
                style={styles.input}
                placeholder="ФИО"
                value={fullName}
                onChangeText={setFullName}
              />
              <TextInput
                style={styles.input}
                placeholder="Телефон"
                value={phone}
                onChangeText={setPhone}
              />

              <Text style={styles.label}>Роль пользователя</Text>
              <View style={styles.roleRow}>
                {['Студент', 'Преподаватель', 'Администратор', 'Менеджер'].map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[styles.roleButton, role === item && styles.roleActive]}
                    onPress={() => setRole(item)}
                  >
                    <Text style={role === item ? styles.roleTextActive : styles.roleText}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Пароль"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={mode === 'login' ? handleLogin : handleRegister}
          >
            <Text style={styles.primaryButtonText}>
              {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </Text>
          </TouchableOpacity>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Демо-аккаунты</Text>
            <Text style={styles.demoText}>admin@test.com / 123456</Text>
            <Text style={styles.demoText}>teacher@test.com / 123456</Text>
            <Text style={styles.demoText}>student@test.com / 123456</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'details' && selectedCourse) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.mainTitle}>Детали курса</Text>

          <View style={styles.detailsCard}>
            <Text style={styles.detailsTitle}>{selectedCourse.title}</Text>
            <Text style={styles.detailsText}>Секция: {selectedCourse.section}</Text>
            <Text style={styles.detailsText}>Уроков: {selectedCourse.lessons}</Text>
            <Text style={styles.detailsText}>
              Преподаватель: {selectedCourse.teacher}
            </Text>
            <Text style={styles.detailsText}>
              Статус: {selectedCourse.archived ? 'Архивный' : 'Активный'}
            </Text>

            <Text style={[styles.detailsText, { marginTop: 12 }]}>
              Описание:
            </Text>
            <Text style={styles.description}>{selectedCourse.description}</Text>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setScreen('courses')}
          >
            <Text style={styles.primaryButtonText}>Назад к курсам</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'admin' && currentUser?.role === 'Администратор') {
    const totalUsers = users.length;
    const totalCourses = courses.length;
    const archivedCourses = courses.filter((c) => c.archived).length;
    const activeCourses = totalCourses - archivedCourses;

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.mainTitle}>Панель администратора</Text>

          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Статистика системы</Text>
            <Text style={styles.statsText}>Пользователей: {totalUsers}</Text>
            <Text style={styles.statsText}>Курсов всего: {totalCourses}</Text>
            <Text style={styles.statsText}>Активных курсов: {activeCourses}</Text>
            <Text style={styles.statsText}>Архивных курсов: {archivedCourses}</Text>
          </View>

          <Text style={styles.sectionTitle}>Пользователи</Text>
          {users.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <Text style={styles.userName}>{user.fullName}</Text>
              <Text style={styles.userInfo}>Email: {user.email}</Text>
              <Text style={styles.userInfo}>Телефон: {user.phone}</Text>
              <Text style={styles.userInfo}>Роль: {user.role}</Text>
            </View>
          ))}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setScreen('courses')}
          >
            <Text style={styles.primaryButtonText}>Назад</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.mainTitle}>Курсы LMS</Text>
          <Text style={styles.subTitle}>
            {currentUser?.fullName} · {currentUser?.role}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Выход</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Поиск курса..."
        value={search}
        onChangeText={setSearch}
      />

      {canManageCourses && (
        <View style={styles.formBlock}>
          <Text style={styles.sectionTitle}>Добавить курс</Text>
          <TextInput
            style={styles.input}
            placeholder="Название курса"
            value={courseTitle}
            onChangeText={setCourseTitle}
          />
          <TextInput
            style={styles.input}
            placeholder="Секция"
            value={courseSection}
            onChangeText={setCourseSection}
          />
          <TextInput
            style={styles.input}
            placeholder="Количество уроков"
            value={courseLessons}
            onChangeText={setCourseLessons}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Описание курса"
            value={courseDescription}
            onChangeText={setCourseDescription}
            multiline
          />

          <TouchableOpacity style={styles.primaryButton} onPress={addCourse}>
            <Text style={styles.primaryButtonText}>Создать курс</Text>
          </TouchableOpacity>
        </View>
      )}

      {currentUser?.role === 'Администратор' && (
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => setScreen('admin')}
        >
          <Text style={styles.adminButtonText}>Открыть панель администратора</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={filteredCourses}
        keyExtractor={(item) => item.id}
        renderItem={renderCourse}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Курсы не найдены</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8fc',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#243b6b',
  },
  subTitle: {
    fontSize: 14,
    color: '#5d6f96',
    marginTop: 4,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dbe3f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 10,
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    backgroundColor: '#eaf0fb',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  switchActive: {
    backgroundColor: '#355cbb',
  },
  switchText: {
    color: '#355cbb',
    fontWeight: '600',
  },
  switchTextActive: {
    color: '#fff',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#31456f',
    marginBottom: 8,
  },
  roleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  roleButton: {
    borderWidth: 1,
    borderColor: '#bfd0f4',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  roleActive: {
    backgroundColor: '#355cbb',
    borderColor: '#355cbb',
  },
  roleText: {
    color: '#355cbb',
    fontSize: 13,
  },
  roleTextActive: {
    color: '#fff',
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: '#355cbb',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  demoBox: {
    marginTop: 8,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbe3f0',
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 8,
  },
  demoText: {
    color: '#4b5f8f',
    marginBottom: 4,
  },
  formBlock: {
    backgroundColor: '#eef3ff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#dbe3f0',
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 8,
  },
  cardText: {
    color: '#4e5f86',
    fontSize: 14,
    marginBottom: 4,
  },
  cardButtons: {
    flexDirection: 'row',
    marginTop: 12,
  },
  smallButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    marginRight: 10,
  },
  archiveButton: {
    backgroundColor: '#5b7bd5',
  },
  deleteButton: {
    backgroundColor: '#e65a6b',
  },
  smallButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbe3f0',
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 10,
  },
  detailsText: {
    fontSize: 15,
    color: '#4e5f86',
    marginBottom: 6,
  },
  description: {
    fontSize: 15,
    color: '#333',
    lineHeight: 21,
  },
  adminButton: {
    backgroundColor: '#1e8f72',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  adminButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbe3f0',
    marginBottom: 14,
  },
  statsTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 10,
  },
  statsText: {
    fontSize: 15,
    color: '#4e5f86',
    marginBottom: 6,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbe3f0',
    marginBottom: 10,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#243b6b',
    marginBottom: 6,
  },
  userInfo: {
    color: '#4e5f86',
    marginBottom: 4,
  },
  logoutButton: {
    backgroundColor: '#e65a6b',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
  },
  emptyText: {
    textAlign: 'center',
    color: '#6f7f9f',
    marginTop: 30,
    fontSize: 16,
  },
});