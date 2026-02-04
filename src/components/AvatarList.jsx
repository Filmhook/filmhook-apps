import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const AvatarList = ({ stories, onStoryPress }) => {
    const renderItem = ({ item, index }) => {
        return (
            <TouchableOpacity style={styles.avatarItem} onPress={() => onStoryPress(index)}>
                <Image source={{ uri: item.profile }} style={styles.avatar} />
                <Text style={styles.username}>{item.username}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={stories}
                horizontal
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#000',
        paddingVertical: 10,
    },
    listContent: {
        paddingHorizontal: 10,
    },
    avatarItem: {
        alignItems: 'center',
        marginRight: 20,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: '#25D366',
    },
    username: {
        marginTop: 5,
        fontSize: 12,
        color: '#fff',
    },
});
