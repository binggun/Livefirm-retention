<template>
  <div class="common-layout">
    <el-container>
      <el-header>
        <el-row :gutter="20">
          <el-col :span="10"
            ><div class="grid-content bg-purple">
              <h1>Retention management</h1>
            </div></el-col
          >
          <el-col :span="8">
            <div class="grid-content bg-purple">
            <el-radio v-model="companyName" label="Livefirm">Livefirm</el-radio>
            <el-radio v-model="companyName" label="Aulfon">Aulfon</el-radio>
          </div>
          </el-col>
          
          <el-col :span="6"
            ><div class="grid-content bg-purple">
              <el-button
                v-if="!user && !error"
                type="primary"
                class="btn btn-info"
                @click="onLogin"
                >Log in</el-button
              >
              <div v-if="user && !error">
                Welcome {{ user.name }}
                <el-button type="primary" @click="onLogoutLocal"
                  >Log out</el-button
                >
              </div>
            </div></el-col
          >
        </el-row>
        <el-row>
          
        </el-row>
      </el-header>
      <el-main>
        <el-tabs
          v-model="activeName"
          class="demo-tabs"
          @tab-click="handleClick"
        >
          <el-tab-pane label="Retention" name="first"
            ><UploadDataFile
              :contacts="contacts"
              :emailTemplate="emailTemplate"
              :companyName="companyName"
            ></UploadDataFile
          ></el-tab-pane>
          <el-tab-pane label="Contacts" name="second"
            >Contacts<Contact
              :user="user"
              :key="contactKey"
              @fetch-contacts="getContacts"
            ></Contact
          ></el-tab-pane>
          <el-tab-pane label="Email Template" name="third"
            ><EmailTemplate @fetch-template="getTemplate"></EmailTemplate
          ></el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
  </div>
</template>
<script>
import auth from "./services/auth.js";
import Contact from "./components/Contact.vue";
import UploadDataFile from "./components/UploadDataFile.vue";
import EmailTemplate from "./components/EmailTemplate.vue";

export default {
  name: "App",
  data: function () {
    return {
      companyName: "Livefirm",
      contactKey: 0,
      activeName: "first",
      emailTemplate: {},
      // User account object synced with MSAL getAccount()
      user: { username: "test", name: "test" },
      // Access token fetched via MSAL for calling Graph API
      accessToken: "",
      contacts: [
        {
          contractor: "test company",
          emailAddress: "test@tesstcomdpany.co.nz"
        }
      ],
      // Any errors
      error: ""
    };
  },

  components: { Contact, UploadDataFile, EmailTemplate },

  async created() {
    let CLIENT_ID = "c556117e-11b3-486a-b49b-874574349919";

    // Basic setup of MSAL helper with client id, or give up
    if (CLIENT_ID) {
      auth.configure(CLIENT_ID, false);
      // Restore any cached or saved local user
      this.user = auth.user();
      console.log(`configured ${auth.isConfigured()}`);
    } else {
      this.error = "CLIENT_ID is not set, the app will not function! 😥";
    }
  },

  methods: {
    handleClick(tab, event) {
      //console.log(tab, event);
    },

    async onLogin() {
      try {
        await auth.login();
        this.user = auth.user();
        //this.$emit("loginComplete");
      } catch (err) {
        this.error = err.toString();
      }
    },
    onLogoutLocal() {
      this.user = null;
      auth.clearLocal();
    },
    getContacts(_contacts) {
      //this.contactKey += 1;
      this.contacts = _contacts;
    },
    getTemplate(_template) {
      this.emailTemplate = _template;
    }
  }
};
</script>
<style>
.el-container {
  margin: 60px;
}
</style>
