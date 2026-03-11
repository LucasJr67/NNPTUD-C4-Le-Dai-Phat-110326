var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles')

// GET all roles (chi lay nhung role chua bi xoa)
router.get('/', async function (req, res, next) {
  try {
    let roles = await roleModel.find({ isDeleted: false });
    res.send(roles);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

// GET role by id
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// GET all users by role id: /roles/:id/users
router.get('/:id/users', async function (req, res, next) {
  try {
    let id = req.params.id;
    let role = await roleModel.findById(id);
    if (!role || role.isDeleted) {
      return res.status(404).send({ message: "ROLE NOT FOUND" });
    }
    let userModel = require('../schemas/users');
    let users = await userModel.find({ role: id, isDeleted: false }).populate({
      path: 'role',
      select: 'name description'
    });
    res.send(users);
  } catch (error) {
    res.status(404).send({ message: "ROLE NOT FOUND" });
  }
});

// POST create new role
router.post('/', async function (req, res, next) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    });
    await newRole.save();
    res.send(newRole);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

// PUT update role by id
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      let keys = Object.keys(req.body);
      for (const key of keys) {
        result[key] = req.body[key];
      }
      await result.save();
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

// DELETE soft delete role by id (xoá mềm)
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({ message: "ID NOT FOUND" });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({ message: "ID NOT FOUND" });
  }
});

module.exports = router;
