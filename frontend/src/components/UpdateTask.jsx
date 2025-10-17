import { useEffect, useState } from "react";
import "../styles/addTask.css";
import { useParams } from "react-router-dom";
import { useNavigate } from 'react-router-dom';

const UpdateTask = () => {
    const [taskData, setTaskData] = useState();
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        // Fetch existing task data to pre-fill the form (not implemented here)
        getTask(id);
    }, []);

    const getTask = async (taskId) => {
        const response = await fetch(`http://localhost:5000/task/${taskId}`,
            {
                method: "GET",
                credentials: "include",
                body: JSON.stringify(taskData),
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        const data = await response.json();
        if (data.result) {
            setTaskData(data.result);
        }
    };

    const handleUpdateTask = async () => {
        let task = await fetch("http://localhost:5000/update_task", {
            method: "PUT",
            credentials: "include",
            body: JSON.stringify(taskData),
            headers: {
                "Content-Type": "application/json",
            },
        });

        task = await task.json();
        if (task) {
            navigate('/');
        }
    };

    return (
        <>
            <div className="container">
                <h1>Update Task</h1>

                <label htmlFor="">Title</label>
                <input
                    value={taskData?.title || ""}
                    onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                    type="text"
                    name="title"
                    placeholder="Enter Task"
                />
                <label htmlFor="">Description</label>
                <textarea
                    value={taskData?.description || ""}
                    onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
                    rows={4}
                    name="description"
                    placeholder="Enter task description"
                    id=""
                ></textarea>
                <button onClick={handleUpdateTask} className="submit">
                    Update Task
                </button>
            </div>
        </>
    );
};

export default UpdateTask;