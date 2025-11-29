import React from "react";
import { Table, Thead, Tbody, Tr, Th, Td } from "@patternfly/react-table";
import { tabledata } from "./metadata";

const data = tabledata;

const Accounts = () => {
  return (
    <div>
      <h1>Accounts Management easyHPC </h1>
      <Table aria-label="Accounts Table">
        <Thead>
          <Tr>
            {data.columns.map(
              (
                col: { title: string; dataIndex: string; isSortable: boolean },
                idx: number,
              ) => (
                <Th key={idx}>{col.title}</Th>
              ),
            )}
            </Tr>
          </Thead>
        <Tbody>
          {data.rows.map((row: any, rowIdx: number) => (
            <Tr key={rowIdx}>
              {Object.values(row).map((cell: any, cellIdx: number) => (
                <Td key={cellIdx}>{cell}</Td>
              ))}
              </Tr>
          ))}
          </Tbody>
        </Table>
      {/* Add your accounts management UI here */}
      </div>
  );
};

export default Accounts;
