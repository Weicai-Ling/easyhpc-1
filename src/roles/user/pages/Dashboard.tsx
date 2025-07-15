import React from "react";
import SqueueCard from "../components/cards/SqueueCard";
import SinfoCard from "../components/cards/SinfoCard";

// import cockpit from "cockpit";

const Dashboard = () => {
    return (
        <div id="dashboard">
            <SinfoCard />
            <SqueueCard />
        </div>
    );
};

export default Dashboard;
