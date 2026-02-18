import React from "react";
import { SafeAreaView } from "react-native";
import Router from "./Router";

export default function App() {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
            <Router />
        </SafeAreaView>
    );
}