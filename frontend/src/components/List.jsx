import { Fragment, useState, useEffect } from "react"
import "../styles/list.css";
import { Link } from "react-router-dom";

const List = () => {

    const [taskData, setTaskData] = useState();
    const [selectedTask, setSelectedTask] = useState([]);

    useEffect(() => {
        getListData();
    }, []);

    const getListData = async () => {
        let list = await fetch('http://localhost:5000/tasks', {
            method: "GET",
            credentials: 'include',
            headers: {
                "Content-Type": "application/json"
            }
        });
        list = await list.json();

        if (list.success) {
            setTaskData(list.result);
        }
        else {
            alert("Failed to fetch tasks. Please try again.");
        }
    }

    const deleteTask = async (id) => {
        let item = await fetch(`http://localhost:5000/delete_task/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        item = await item.json();

        if (item.success) {
            getListData();
        } else {
            alert("Failed to delete task. Please try again.");
        }
    }

    const selectAll = (e) => {
        if (e.target.checked) {
            let allTask = taskData.map((item) => item._id);
            setSelectedTask(allTask);
        } else {
            setSelectedTask([]);
        }
    }

    const selectSingleItem = (id) => {
        console.log(id)
        if (selectedTask.includes(id)) {
            let items = selectedTask.filter((item) => item !== id);
            setSelectedTask([items]);
        }
        else {
            setSelectedTask([...selectedTask, id]);
        }

    }

    const deleteMultiple = async () => {
        console.log(selectedTask);
        let item = await fetch(`http://localhost:5000/delete_multiple`,
            {
                method: 'DELETE',
                body: JSON.stringify(selectedTask),
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );
        item = await item.json();

        if (item.success) {
            getListData();
            alert("All Selected Task's are Deleted Successfully");
        } else {
            alert("Failed to delete tasks. Please try again.");
        }
    }

    return (
        <div className="list-container">
            <h1>To Do List</h1>
            <button
                onClick={deleteMultiple}
                className="delete-item delete-all"
            >Delete All</button>
            <ul className="task-list">
                <li className="list-header"><input
                    onChange={selectAll}
                    type="checkbox" /></li>
                <li className="list-header">S.no</li>
                <li className="list-header">Title</li>
                <li className="list-header">Description</li>
                <li className="list-header">Action</li>

                {
                    taskData && taskData.map((item, index) => (
                        <Fragment key={item._id}>
                            <li className="list-item"><input
                                onChange={() => selectSingleItem(item._id)}
                                checked={selectedTask.includes(item._id)}
                                type="checkbox" /></li>
                            <li className="list-item">{index + 1}</li>
                            <li className="list-item">{item.title}</li>
                            <li className="list-item">{item.description}</li>
                            <li className="list-item"><button
                                onClick={() => deleteTask(item._id)}
                                className="delete-item"
                            >Delete</button>
                                <Link
                                    to={`/update/${item._id}`}
                                    className="update-item">
                                    Update
                                </Link></li>
                        </Fragment>
                    ))
                }

            </ul>
        </div>
    )
}

export default List