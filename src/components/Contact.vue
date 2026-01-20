<template>
  <div>
    <el-table
      class="contactTable"
      :data="contacts"
      :row-key="row_key"
      style="width: 100%"
    >
      <el-table-column prop="contractor" label="Contactor" width="300" />
      <el-table-column prop="email" label="Email" width="500" />
      <el-table-column fixed="right" label="Action" width="300">
        <template #default="scope">
          <el-button @click="editRow(scope.row)" type="primary" size="small"
            >Edit</el-button
          ><el-popconfirm
            title="Delete contact"
            @confirm="removeRow(scope.row)"
          >
            <template #reference>
              <el-button type="danger" size="small">Remove</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <el-form title="Add contact" :inline="true" class="demo-form-inline">
      <el-form-item label="Contractor">
        <el-input v-model="contact.contractor" placeholder="Contractor" />
      </el-form-item>
      <el-form-item label="Email">
        <el-input v-model="contact.email" placeholder="Email"> </el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="addContact">Add</el-button>
      </el-form-item>
    </el-form>
  </div>
  <el-dialog title="Edit contact" v-model="dialogFormVisible">
    <el-form :inline="true" :model="formInline" class="demo-form-inline">
      <el-form-item label="Contractor">
        <el-input v-model="edit_Contact.contractor" placeholder="Contractor" />
      </el-form-item>
      <el-form-item label="Email">
        <el-input v-model="edit_Contact.email" placeholder="Email"> </el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="editContact">Edit</el-button>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogFormVisible = false">Close</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
//import graph from "../services/graph.js";
import { ElMessage } from "element-plus";
import axios from "axios";

export default {
  props: ["user"],
  emits: ["fetchContacts"],
  data() {
    return {
      contact: {
        contractor: "",
        email: ""
      },
      edit_Contact: {
        id: "",
        contractor: "",
        email: ""
      },
      contacts: [],
      graphDetails: {},
      dialogFormVisible: false
    };
  },
  created() {
    //this.fetchContacts();
    //this.fetchGraphDetails();
  },
  mounted() {
    this.getContacts();
  },
  methods: {
    /*
    async fetchContacts() {
      try {
        let temp_contacts = await graph.getContacts(
          this.retentionContactFolderID
        );
        this.contacts = temp_contacts.map(function (c) {
          return {
            id: c.id,
            contractor: c.givenName,
            emailAddress:
              c.emailAddresses.length > 0 ? c.emailAddresses[0].address : "N/A",
            address: `${c.businessAddress.street}, ${c.businessAddress.city}, ${c.businessAddress.countryOrRegion}, ${c.businessAddress.state}, ${c.businessAddress.postalCode}`
          };
        });
        this.$emit("fetchContacts", this.contacts);
      } catch (err) {
        this.error = err;
      }
    },
    async fetchGraphDetails() {
      if (!this.user || this.user.username == "demo@example.net") {
        return;
      }

      try {
        this.graphDetails = await graph.getSelf();
        this.accessToken = graph.getAccessToken();
      } catch (err) {
        this.error = err;
      }
    },
    async editRow(scopeRow) {
      this.dialogFormVisible = true;
      this.edit_Contact.id = scopeRow.id;
      this.edit_Contact.contractor = scopeRow.contractor;
      this.edit_Contact.emailAddress = scopeRow.emailAddress;
    },
    async removeRow(scopeRow) {
      this.removeContact(scopeRow);
    },
    async addContact() {
      try {
        const result = await graph.createContact(
          this.contact,
          this.retentionContactFolderID
        );
        ElMessage.success({
          message: `Add ${this.contact.contractor} email success`,
          type: "success"
        });
        this.fetchContacts();
        this.contact = {
          contractor: "",
          emailAddress: ""
        };
      } catch (err) {
        this.error = err;
        ElMessage.warning({
          message: `Add ${this.contact.contractor} email fail, please try again`,
          type: "warning"
        });
      }
    },
    async editContact() {
      const _contact = {
        id: "",
        givenName: "",
        emailAddresses: [{ address: "" }]
      };
      _contact.id = this.edit_Contact.id;
      _contact.givenName = this.edit_Contact.contractor;
      _contact.emailAddresses[0].address = this.edit_Contact.emailAddress;
      try {
        const result = await graph.editContact(
          _contact,
          this.retentionContactFolderID
        );
        this.fetchContacts();
        this.edit_Contact = {
          id: "",
          contractor: "",
          emailAddress: ""
        };
        this.dialogFormVisible = false;
        ElMessage.success({
          message: `Edit ${_contact.givenName} email success`,
          type: "success"
        });
      } catch (err) {
        this.error = err;
        ElMessage.warning({
          message: `Edit ${_contact.givenName} email fail, please try again`,
          type: "warning"
        });
      }
    },
    async removeContact(_contact) {
      try {
        const result = await graph.removeContact(
          _contact.id,
          this.retentionContactFolderID
        );
        //console.log(result);
        this.fetchContacts();
        ElMessage.success({
          message: `Remove ${_contact.contractor} email success`,
          type: "success"
        });
      } catch (err) {
        this.error = err;
        ElMessage.warning({
          message: `Remove ${_contact.contractor} email fail, please try again`,
          type: "warning"
        });
      }
    }
  */
    row_key(row) {
      return row.id;
    },
    getContacts() {
      let that = this;
      axios
        .get("/api/lfretention/contacts")
        .then(function (res) {
          that.contacts = res.data;
          that.$emit("fetchContacts", that.contacts);
          that.$message({
            type: "success",
            message: "load contacts success!"
          });
        })
        .catch(function (e) {
          console.log(e);
          that.$message({
            type: "info",
            message: `sth wrong with ${e}`
          });
        });
    },
    addContact() {
      let that = this;
      axios
        .post("/api/lfretention/addcontact", that.contact)
        .then(function (res) {
          that.getContacts();
          that.$message({
            type: "success",
            message: "add contact success!"
          });
        })
        .catch(function (e) {
          if (e.response.data.code == "SQLITE_CONSTRAINT") {
            that.$message({
              type: "info",
              message: `the contractor is already exist`
            });
          } else {
            that.$message({
              type: "info",
              message: `sth wrong with ${e}`
            });
          }
        });
    },
    editRow(scopeRow) {
      this.dialogFormVisible = true;
      this.edit_Contact.id = scopeRow.rowid;
      this.edit_Contact.contractor = scopeRow.contractor;
      this.edit_Contact.email = scopeRow.email;
    },
    editContact() {
      let that = this;
      axios
        .post("/api/lfretention/editcontact", that.edit_Contact)
        .then(function (res) {
          that.getContacts();
          that.$message({
            type: "success",
            message: "edit contact success!"
          });
        })
        .catch(function (e) {
          if (e.response.data.code == "SQLITE_CONSTRAINT") {
            that.$message({
              type: "info",
              message: `the contractor is already exist`
            });
          } else {
            that.$message({
              type: "info",
              message: `sth wrong with ${e}`
            });
          }
        });
    },
    removeRow(scopeRow) {
      let that = this;
      axios
        .post("/api/lfretention/removecontact", { id: scopeRow.rowid })
        .then(function (res) {
          that.getContacts();
          that.$message({
            type: "success",
            message: "remove contact success!"
          });
        })
        .catch(function (e) {
          console.log(e);
          that.$message({
            type: "info",
            message: `sth wrong with ${e}`
          });
        });
    }
  }
};
</script>
<style>
.contactTable {
  padding-top: 20px;
  padding-bottom: 20px;
}
</style>
