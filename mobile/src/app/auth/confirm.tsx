import { Redirect } from "expo-router";

/** The address in our emails. The code is taken out of it before any page opens (+native-intent), so this only answers a link that lost its code. */
export default function Confirm() { return <Redirect href="/login" />; }
