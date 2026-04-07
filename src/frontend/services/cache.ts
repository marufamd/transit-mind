import { createMMKV } from "react-native-mmkv";

export const storage = createMMKV({
	id: "transit-mind-storage",
	encryptionKey: "kinetic-pulse",
});

export const cacheData = (key: string, data: any) => {
	storage.set(key, JSON.stringify(data));
};

export const getCachedData = <T>(key: string): T | null => {
	const data = storage.getString(key);
	if (data) {
		try {
			return JSON.parse(data) as T;
		} catch (e) {
			console.error("Error parsing cached data:", e);
			return null;
		}
	}
	return null;
};
