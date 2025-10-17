import { useState } from "react"
import "../styles/addTask.css"
import { useNavigate } from 'react-router-dom';

const AddTask = () => {
    const [taskData, setTaskData] = useState();
    const navigate = useNavigate();

    const handleAddTask = async (e) => {
        e.preventDefault();
        console.log(taskData);
        let result = await fetch('http://localhost:5000/add_task', {
            method: 'POST',
            body: JSON.stringify(taskData),
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        result = await result.json();
        if (result.success) {
            navigate('/');
        } else {
            alert("Failed to add task. Please try again.");
        }
    }

    return (
        <>
            <div className="container">
                <h1>
                    Add Task
                </h1>

                <label htmlFor="">Title</label>
                <input
                    onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                    type="text" name="title" placeholder="Enter Task" />
                <label htmlFor="">
                    Description
                </label>
                <textarea
                    onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
                    rows={4} name="description" placeholder="Enter task description" id=""></textarea>
                <button
                    onClick={handleAddTask}
                    className="submit">Add New Task</button>

            </div>
        </>
    )
}

export default AddTask