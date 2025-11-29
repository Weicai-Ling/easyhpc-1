export const tabledata = {
  columns: [
    { title: "Account Name", dataIndex: "name", isSortable: true },
    { title: "Email", dataIndex: "email", isSortable: true },
    { title: "Role", dataIndex: "role", isSortable: true },
    { title: "Status", dataIndex: "status", isSortable: true },
  ],
  rows: [
    {
      id: 1,
      name: "John Doe",
      email: "john.doe@example.com",
      role: "Admin",
      status: "Active",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane.smith@example.com",
      role: "User",
      status: "Inactive",
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike.johnson@example.com",
      role: "User",
      status: "Active",
    },
  ],
};
