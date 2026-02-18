import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Image, Modal, PermissionsAndroid, Platform, Pressable, StyleSheet, Text, TextBase, View } from "react-native";
import Mapbox, { Camera, UserTrackingMode } from '@rnmapbox/maps';
import IconMarker from "./assets/icon-marker.png";
import IconMobil from "./assets/icon-mobil.png";
import Geolocation, { GeolocationError, GeolocationResponse } from "@react-native-community/geolocation";

const token = "";

Mapbox.setAccessToken(token);
const IP_HOST = 'https://0750-36-75-151-215.ngrok-free.app/api/v1/offices';

type OfficeType = {
    id: number;
    title: Title;
    category: string;
    sub_category: null;
    address: string;
    phone: string;
    fax: string;
    email: string;
    longitude: string;
    latitude: string;
    image: string;
    images: string;
    status: string;
    created_at: string;
    updated_at: string;
    deleted_at: null;
}

interface Title {
    en: string;
    sc: null;
}

export default function App() {
    const mapboxRef = useRef<Camera>(null);
    const [center, setCenter] = useState<{ lat: number, lng: number }>({ lat: -2.5489, lng: 118.0149 });
    const [offices, setOffices] = useState<OfficeType[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedOffice, setSelectedOffice] = useState<OfficeType | null>(null);
    const [routeGeoJSON, setRouteGeoJSON] = useState<any>(null);
    const [movingDriver, setMovingDriver] = useState<{ lat: number, lng: number }>({ lat: 0, lng: 0 });
    const [visibleUser, setVisibleUser] = useState(false);
    const watchId = useRef<number | null>(null);

    useEffect(() => {
        Mapbox.setTelemetryEnabled(false);
        getOffices();
        if (Platform.OS === 'android') {
            requestPermissionAndroid().then(granted => {
                if (granted) {
                    console.log("Location permission granted");
                } else {
                    console.log("Location permission denied");
                }
            });
        }
        getLocation();
    }, []);

    useEffect(() => {

        if (movingDriver.lat !== 0 && movingDriver.lng !== 0) {
            setVisibleUser(true);
        } else {
            setVisibleUser(false);
        }

        return () => {
            stopTrackingUser();
        }
    }, []);

    const startTrackingUser = () => {
        watchId.current = Geolocation.watchPosition(
            (position: GeolocationResponse) => {
                const { latitude, longitude } = position.coords;
                // opsional: update lokasi manual, jika tidak pakai followUserLocation
                mapboxRef.current?.setCamera({
                    centerCoordinate: [longitude, latitude],
                    zoomLevel: 16,
                    animationDuration: 1000,
                    animationMode: 'easeTo',
                });
                setMovingDriver({ lat: latitude, lng: longitude });
            },
            (error) => {
                console.error("Tracking error", error);
            },
            {
                enableHighAccuracy: true,
                distanceFilter: 10, // update tiap 10 meter
                interval: 5000, // update tiap 5 detik
                fastestInterval: 2000,
            }
        );

        setModalVisible(false);
        setVisibleUser(false);
    };

    const stopTrackingUser = () => {
        if (watchId.current !== null) {
            Geolocation.clearWatch(watchId.current);
            watchId.current = null;
        }
    };

    const requestPermissionAndroid = async () => {
        try {
            const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);

            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                return true;
            }
            return false;
        } catch (error) {
            console.warn("Permission request error: ", error);
            return false;
        }
    }

    const getOffices = async () => {
        try {
            const response = await fetch(IP_HOST, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setOffices(data);
            if (mapboxRef.current) {
                // await mapboxRef.current?.getPointInView([center.lat, center.lng]);
                mapboxRef.current?.setCamera({
                    centerCoordinate: [center.lng, center.lat],
                    zoomLevel: 4,
                    animationDuration: 3000,
                    animationMode: 'flyTo'
                })
            }
            console.log(data);
        } catch (error) {
            console.log(error);
        }
    }

    const getLocation = async () => {
        Geolocation.getCurrentPosition(
            (info: GeolocationResponse) => {
                console.log("Current position: ", info);
                // setCenter({ ...center, lat: info.coords.latitude, lng: info.coords.longitude });
                // mapboxRef.current?.setCamera({
                //     centerCoordinate: [info.coords.longitude, info.coords.latitude],
                //     zoomLevel: 20,
                //     animationDuration: 3000,
                //     animationMode: 'flyTo'
                // })
            }, (error: GeolocationError) => {
                console.error("Error getting location: ", error);
            });
    }

    const getDirections = async (from: [number, number], to: [number, number]) => {
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${from[0]},${from[1]};${to[0]},${to[1]}?geometries=geojson&access_token=${token}`;

        try {
            const response = await fetch(url);
            const json = await response.json();

            if (json.routes && json.routes.length > 0) {
                const route = json.routes[0].geometry;

                console.log("Route found:", route);

                setRouteGeoJSON({
                    type: "Feature",
                    geometry: route
                });
            } else {
                console.warn("No route found");
            }
        } catch (err) {
            console.error("Failed to fetch directions", err);
        }
    };


    const onViewDetail = (data?: OfficeType) => {
        if (mapboxRef.current) {
            // await mapboxRef.current?.getPointInView([center.lat, center.lng]);
            const destination: [number, number] = [Number(data?.longitude), Number(data?.latitude)];

            mapboxRef.current?.setCamera({
                centerCoordinate: [parseFloat(data?.longitude as string), parseFloat(data?.latitude as string)],
                zoomLevel: 14,
                animationDuration: 3000,
                animationMode: 'flyTo'
            })

            Geolocation.getCurrentPosition(
                (info: GeolocationResponse) => {
                    const origin: [number, number] = [info.coords.longitude, info.coords.latitude];

                    // Set kamera ke tujuan
                    mapboxRef.current?.setCamera({
                        centerCoordinate: destination,
                        zoomLevel: 14,
                        animationDuration: 3000,
                        animationMode: 'flyTo'
                    });

                    // Dapatkan rute
                    getDirections(origin, destination);
                },
                (error: GeolocationError) => {
                    console.error("Error getting location for directions:", error);
                }
            );
        }
        setModalVisible(true);
        setSelectedOffice(data || null);
    }

    const onBack = () => {
        if (mapboxRef.current) {
            // await mapboxRef.current?.getPointInView([center.lat, center.lng]);
            mapboxRef.current?.setCamera({
                centerCoordinate: [center?.lng, center?.lat],
                zoomLevel: 14,
                animationDuration: 3000,
                animationMode: 'flyTo'
            })
        }
        setSelectedOffice(null);
        setModalVisible(false);
    }

    return (
        <View style={styles.page}>
            <View style={[styles.container, { height: modalVisible ? Dimensions.get('screen').height - 350 : Dimensions.get('screen').height }]}>
                <Mapbox.MapView style={styles.map} logoEnabled={false}>
                    <Mapbox.Camera
                        ref={mapboxRef}
                        centerCoordinate={[center?.lng, center?.lat]}
                        zoomLevel={4}
                        animationDuration={3000}
                        animationMode="flyTo"
                        followUserLocation={true}
                        followUserMode={UserTrackingMode.FollowWithCourse}
                    />
                    <Mapbox.UserLocation visible={visibleUser} />
                    {/* {routeGeoJSON && (
                        <Mapbox.ShapeSource id="routeSource" shape={routeGeoJSON}>
                            <Mapbox.LineLayer
                                id="routeLine"
                                style={{
                                    lineColor: '#3b82f6',
                                    lineWidth: 4,
                                    lineCap: 'round',
                                    lineJoin: 'round'
                                }}
                            />
                        </Mapbox.ShapeSource>
                    )} */}
                    {/* {movingDriver.lat !== 0 && movingDriver.lng !== 0 && (
                        <Mapbox.MarkerView
                            coordinate={[movingDriver.lng, movingDriver.lat]}
                            anchor={{ x: 0.5, y: 0.5 }}
                            focusable
                        >
                            <Image source={IconMobil} style={{ width: 50, height: 50, objectFit: 'contain' }} />
                        </Mapbox.MarkerView>
                    )} */}
                    {offices.map((office) => {
                        return (
                            <Mapbox.MarkerView
                                key={office.id}
                                coordinate={[parseFloat(office.longitude), parseFloat(office.latitude)]}
                            >
                                <Pressable onPress={() => onViewDetail(office)}>
                                    <Image source={IconMarker} style={{ width: 24, height: 24, objectFit: 'contain' }} />
                                </Pressable>
                            </Mapbox.MarkerView>
                        )
                    })}
                </Mapbox.MapView>
            </View>
            <View style={styles.bottom}>
                <Pressable onPress={onBack} style={{ marginBottom: 16 }}>
                    <Text style={{ fontSize: 24, textAlign: 'right' }}>&times;</Text>
                </Pressable>
                <View style={styles.row}>
                    <Text style={styles.textBase}>{selectedOffice?.title.en}</Text>
                    <Text style={styles.textTint}>Indonesia</Text>
                </View>
                <Text style={styles.textBase}>{selectedOffice?.address}</Text>
                <Text style={styles.textBase}>{selectedOffice?.phone || '-'}</Text>
                <Text style={styles.textBase}>{selectedOffice?.fax || '-'}</Text>
                <Text style={styles.textBase}>{selectedOffice?.email}</Text>

                <Pressable style={styles.buttonGo} onPress={startTrackingUser}>
                    <Text style={{ fontSize: 18, color: 'white', fontWeight: 'bold' }}>Ku Antar Ki'</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        alignItems: 'center',
    },
    container: {
        width: Dimensions.get('screen').width,
    },
    map: {
        flex: 1
    },
    bottom: {
        backgroundColor: '#fff',
        padding: 16,
        height: '100%',
        width: '100%',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    textBase: {
        fontSize: 14,
        color: '#414753',
        fontWeight: '500',
    },
    textTint: {
        fontSize: 12,
        color: '#8992A4',
        fontWeight: '500',
    },
    buttonGo: {
        backgroundColor: '#3b82f6',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 16,
    }
});