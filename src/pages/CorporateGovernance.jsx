import React, { useEffect, useState } from "react";
import api from "./baseUrl"; // Your configured axios instance
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Pagination,
  Typography,
} from "antd";
import {
  MinusCircleOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function CorporateGovernance() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalMode, setModalMode] = useState(null); // 'create', 'edit', 'delete'
  const [selectedItem, setSelectedItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 1;

  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await api.get("/getAllCorporateGovernance");
      setData(res.data.data || []);
    } catch {
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  }

  function openModal(mode, item = null) {
    setModalMode(mode);
    setSelectedItem(item);

    if (mode === "edit" && item) {
      form.setFieldsValue(item);
    } else if (mode === "create") {
      form.resetFields();
      form.setFieldsValue({
        corpoRateTitle: [{ title: "", points: [""] }],
      });
    }
  }

  async function handleSubmit() {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (modalMode === "create") {
        await api.post("/createCorporateGovernance", values);
      } else if (modalMode === "edit") {
        await api.put("/updateCorporateGovernance", {
          ...values,
          id: selectedItem._id,
        });
      }
      fetchData();
      setModalMode(null);
    } catch {
      // Validation or request error
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    setLoading(true);
    try {
      await api.delete("/deleteCorporateGovernance", {
        data: { id: selectedItem._id },
      });
      fetchData();
      setModalMode(null);
      setSelectedItem(null);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    {
      title: "Heading",
      dataIndex: "heading",
      key: "heading",
    },
    {
      title: "Top Description",
      dataIndex: "topDescription",
      key: "topDescription",
      ellipsis: true,
    },
    {
      title: "Sections",
      key: "sections",
      render: (_, record) =>
        record.corpoRateTitle.map((sec, idx) => (
          <div key={idx}>
            <strong>{sec.title}</strong>
            <ul className="pl-4 list-disc">
              {sec.points.map((pt, pIdx) => (
                <li key={pIdx}>{pt}</li>
              ))}
            </ul>
          </div>
        )),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openModal("edit", record)}
            aria-label="Edit"
          />
          <Button
            type="text"
            icon={<DeleteOutlined />}
            danger
            onClick={() => openModal("delete", record)}
            aria-label="Delete"
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Space
        align="center"
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Title level={3}>Corporate Governance</Title>
        <Button type="primary" onClick={() => openModal("create")}>
          Add Data
        </Button>
      </Space>

      <Table
        columns={columns}
        dataSource={data.slice(
          (currentPage - 1) * pageSize,
          currentPage * pageSize
        )}
        rowKey="_id"
        loading={loading}
        pagination={false}
        bordered
        size="middle"
      />

      <Pagination
        style={{ marginTop: 16, textAlign: "right" }}
        current={currentPage}
        pageSize={pageSize}
        total={data.length}
        onChange={(page) => setCurrentPage(page)}
      />

      <Modal
        visible={modalMode !== null}
        title={
          modalMode === "delete"
            ? "Delete Entry"
            : modalMode === "edit"
            ? "Edit Entry"
            : "New Entry"
        }
        onCancel={() => setModalMode(null)}
        onOk={modalMode === "delete" ? handleDelete : handleSubmit}
        confirmLoading={loading}
        okText={
          modalMode === "delete"
            ? "Delete"
            : modalMode === "edit"
            ? "Update"
            : "Create"
        }
        okButtonProps={modalMode === "delete" ? { danger: true } : {}}
        width={700}
      >
        {modalMode === "delete" ? (
          <Text>
            Are you sure you want to delete{" "}
            <strong>{selectedItem?.heading}</strong>?
          </Text>
        ) : (
          <Form form={form} layout="vertical" autoComplete="off">
            <Form.Item
              name="heading"
              label="Heading"
              rules={[{ required: true, message: "Please enter heading" }]}
            >
              <Input placeholder="Heading" />
            </Form.Item>

            <Form.Item
              name="topDescription"
              label="Top Description"
              rules={[
                { required: true, message: "Please enter top description" },
              ]}
            >
              <Input.TextArea rows={2} placeholder="Top Description" />
            </Form.Item>

            <Form.List name="corpoRateTitle">
              {(sections, { add, remove }) => (
                <>
                  {sections.map((sec) => (
                    <Space
                      key={sec.key}
                      direction="vertical"
                      style={{ marginBottom: 12, display: "block" }}
                    >
                      <Space align="center">
                        <Form.Item
                          {...sec}
                          name={[sec.name, "title"]}
                          label={`Section Title`}
                          rules={[
                            {
                              required: true,
                              message: "Section title required",
                            },
                          ]}
                        >
                          <Input placeholder="Section Title" />
                        </Form.Item>
                        {sections.length > 1 && (
                          <MinusCircleOutlined
                            onClick={() => remove(sec.name)}
                          />
                        )}
                      </Space>

                      <Form.List name={[sec.name, "points"]}>
                        {(points, { add: addPoint, remove: removePoint }) => (
                          <>
                            {points.map((pt) => (
                              <Space
                                key={pt.key}
                                align="baseline"
                                style={{ display: "flex", marginBottom: 8 }}
                              >
                                <Form.Item
                                  {...pt}
                                  name={[pt.name]}
                                  rules={[
                                    {
                                      required: true,
                                      message: "Point is required",
                                    },
                                  ]}
                                >
                                  <Input placeholder="Point" />
                                </Form.Item>
                                {points.length > 1 && (
                                  <MinusCircleOutlined
                                    onClick={() => removePoint(pt.name)}
                                  />
                                )}
                              </Space>
                            ))}
                            <Button
                              type="dashed"
                              onClick={() => addPoint()}
                              block
                              icon={<PlusOutlined />}
                            >
                              Add Point
                            </Button>
                          </>
                        )}
                      </Form.List>
                    </Space>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<PlusOutlined />}
                  >
                    Add Section
                  </Button>
                </>
              )}
            </Form.List>

            <Form.Item
              name="description"
              label="Full Description"
              rules={[
                { required: true, message: "Please enter full description" },
              ]}
            >
              <Input.TextArea rows={3} placeholder="Full Description" />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
}
