import React, { Component } from 'react'
import { Container, Button, Table, Form, Row, Col, Modal } from 'react-bootstrap'
import authHeader from '../services/auth-header';

export default class DriverManagement extends Component {
    constructor(){
        super();
        this.state = {
            list: [],
            message: '',
            q: '',
            sortBy: 'name',
            showEditModal: false,
            selectedDriver: null
        };
        // Refs for create form
        this.name = React.createRef();
        this.email = React.createRef();
        this.phone = React.createRef();
        this.address = React.createRef();
        this.password = React.createRef();
        this.licenseNumber = React.createRef();
        this.experienceYears = React.createRef();
        this.licenseImageUrl = React.createRef();
        
        // Refs for edit form
        this.editName = React.createRef();
        this.editEmail = React.createRef();
        this.editPhone = React.createRef();
        this.editAddress = React.createRef();
        this.editLicenseNumber = React.createRef();
        this.editExperienceYears = React.createRef();
        this.editLicenseImageUrl = React.createRef();
    }

    componentDidMount(){
        this.fetchDrivers();
    }

    fetchDrivers(){
        const { q, sortBy } = this.state;
        const query = new URLSearchParams();
        if(q) query.set('q', q);
        if(sortBy) query.set('sortBy', sortBy);
        query.set('_ts', Date.now());
        fetch('http://localhost:8010/api/v1/drivers?'+query.toString(),{ headers: authHeader(), cache: 'no-store' })
          .then(r=> r.json())
          .then(d=> this.setState({ list: d.data || [] }))
          .catch(()=> this.setState({ message: 'Failed to load drivers' }));
    }

    async saveDriver(e){
        e.preventDefault();
        
        // Get form values
        const formData = {
            name: this.name.current.value?.trim(),
            email: this.email.current.value?.trim(),
            phone: this.phone.current.value?.trim(),
            address: this.address.current.value?.trim(),
            password: this.password.current.value?.trim(),
            licenseNumber: this.licenseNumber.current.value?.trim(),
            experienceYears: this.experienceYears.current.value?.trim(),
            licenseImageUrl: this.licenseImageUrl.current.value?.trim()
        };
        
        // Validate required fields
        const missingFields = [];
        if(!formData.name) missingFields.push('Name');
        if(!formData.email) missingFields.push('Email');
        if(!formData.phone) missingFields.push('Phone');
        if(!formData.address) missingFields.push('Address');
        if(!formData.password) missingFields.push('Password');
        if(!formData.licenseNumber) missingFields.push('License Number');
        if(!formData.experienceYears) missingFields.push('Experience Years');
        if(!formData.licenseImageUrl) missingFields.push('License Image URL');
        
        if(missingFields.length > 0){
            this.setState({message: `Please fill in: ${missingFields.join(', ')}`});
            return;
        }
        
        // Validate license number format
        const licenseOk = /^[A-Z0-9-]{5,20}$/i.test(formData.licenseNumber);
        if(!licenseOk){
            this.setState({message: 'Invalid license number format (5-20 alphanumeric characters)'});
            return;
        }
        
        // Validate experience years
        const experienceYears = Number(formData.experienceYears);
        if(isNaN(experienceYears) || experienceYears < 0){
            this.setState({message: 'Experience years must be a valid number (0 or greater)'});
            return;
        }
        
        try{
            const requestBody = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                password: formData.password,
                licenseNumber: formData.licenseNumber,
                experienceYears: experienceYears,
                licenseImageUrl: formData.licenseImageUrl
            };
            
            console.log('Sending driver data:', requestBody);
            
            const res = await fetch('http://localhost:8010/api/v1/drivers',{
                method: 'POST',
                headers: {
                    ...authHeader(),
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });
            
            const payload = await res.json();
            console.log('Driver creation response:', res.status, payload);
            
            if(res.status === 201){
                this.setState({message: 'Driver saved successfully'});
                // Clear form fields
                e.target.reset();
                this.name.current.value = '';
                this.email.current.value = '';
                this.phone.current.value = '';
                this.address.current.value = '';
                this.password.current.value = '';
                this.licenseNumber.current.value = '';
                this.experienceYears.current.value = '';
                this.licenseImageUrl.current.value = '';
                this.fetchDrivers();
            }else{
                const errorMsg = payload?.message || payload?.error || 'Unable to save driver details';
                this.setState({message: errorMsg});
            }
        }catch(err){
            console.error('Driver creation error:', err);
            this.setState({message: 'Network error. Please check your connection and try again.'});
        }
    }
    
        async updateDriver(e){
            e.preventDefault();
            if(!this.editName.current.value || !this.editEmail.current.value || !this.editPhone.current.value || !this.editAddress.current.value || !this.editLicenseNumber.current.value || !this.editExperienceYears.current.value || !this.editLicenseImageUrl.current.value){
                this.setState({message: 'Incomplete form submission'});
                return;
            }
            const licenseOk = /^[A-Z0-9-]{5,20}$/i.test(this.editLicenseNumber.current.value);
            if(!licenseOk){
                this.setState({message: 'Invalid license number format'});
                return;
            }
            try{
                const selectedId = this.state.selectedDriver && this.state.selectedDriver._id;
                const res = await fetch('http://localhost:8010/api/v1/drivers/'+selectedId,{
                    method: 'PATCH',
                    headers: {
                        ...authHeader(),
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: this.editName.current.value,
                        email: this.editEmail.current.value,
                        phone: this.editPhone.current.value,
                        address: this.editAddress.current.value,
                        licenseNumber: this.editLicenseNumber.current.value,
                        experienceYears: Number(this.editExperienceYears.current.value),
                        licenseImageUrl: this.editLicenseImageUrl.current.value
                    })
                });
                const payload = await res.json().catch(()=>null);
                console.log('Update response:', res.status, payload);
                if(res.ok && payload && payload.success){
                    // Optimistic update UI with returned driver data
                    this.setState(prev=>({
                        list: prev.list.map(d=> d._id === selectedId ? (payload.data || d) : d),
                        message: 'Driver updated',
                        showEditModal: false,
                        selectedDriver: null
                    }), ()=> this.fetchDrivers());
                }else{
                    const msg = (payload && (payload.message || payload.error)) || 'Unable to update driver details. Please check your connection and try again.';
                    this.setState({message: msg});
                }
            }catch(err){
                console.error('Update error:', err); // Debug log
                this.setState({message: 'Unable to update driver details. Please check your connection and try again.'});
            }
        }

    async deleteDriver(id){
        const res = await fetch('http://localhost:8010/api/v1/drivers/'+id,{ method:'DELETE', headers: authHeader() });
        if(res.status === 201){ this.fetchDrivers(); return; }
        const payload = await res.json().catch(()=>null);
        this.setState({message: (payload && payload.message) || 'Delete failed'});
    }

    openEditModal(driver){
        this.setState({
            showEditModal: true,
            selectedDriver: driver
        }, () => {
            // Populate form fields with driver data
            this.editName.current.value = driver.name;
            this.editEmail.current.value = driver.email;
            this.editPhone.current.value = driver.phone;
            this.editAddress.current.value = driver.address;
            this.editLicenseNumber.current.value = driver.licenseNumber;
            this.editExperienceYears.current.value = driver.experienceYears;
            this.editLicenseImageUrl.current.value = driver.licenseImageUrl;
        });
    }

    closeEditModal(){
        this.setState({
            showEditModal: false,
            selectedDriver: null
        });
    }

    render(){
        return (
            <div className="MainDiv">
              <Container className="mt-3 p-3">
                {this.state.message && <div className="alert alert-info" role="alert">{this.state.message}</div>}
                <h4 className="mb-3">Driver Management</h4>

                <Form onSubmit={this.saveDriver.bind(this)}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Name</Form.Label>
                        <Form.Control ref={this.name} type="text" placeholder="Driver name" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Email</Form.Label>
                        <Form.Control ref={this.email} type="email" placeholder="Email address" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Phone</Form.Label>
                        <Form.Control ref={this.phone} type="text" placeholder="Phone number" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Home Address</Form.Label>
                        <Form.Control ref={this.address} type="text" placeholder="Address" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Password</Form.Label>
                        <Form.Control ref={this.password} type="password" placeholder="Password" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>License Number</Form.Label>
                        <Form.Control ref={this.licenseNumber} type="text" placeholder="License number" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>Experience (years)</Form.Label>
                        <Form.Control ref={this.experienceYears} type="number" placeholder="Experience" required />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-2">
                        <Form.Label>License Image URL</Form.Label>
                        <Form.Control ref={this.licenseImageUrl} type="text" placeholder="https://..." required />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Button type="submit" className="mt-2">Save</Button>
                </Form>

                <hr/>
                <Row className="mb-2">
                  <Col md={6}>
                    <Form.Control placeholder="Search by name/license/status" value={this.state.q} onChange={(e)=> this.setState({q: e.target.value}, ()=> this.fetchDrivers()) } />
                  </Col>
                  <Col md={3}>
                    <Form.Control as="select" value={this.state.sortBy} onChange={(e)=> this.setState({sortBy: e.target.value}, ()=> this.fetchDrivers()) }>
                      <option value="name">Name</option>
                      <option value="licenseNumber">License</option>
                      <option value="status">Status</option>
                      <option value="-createdAt">Newest</option>
                    </Form.Control>
                  </Col>
                </Row>

                <Table striped bordered hover size="sm">
                  <thead>
                    <tr>
                      <th>Name</th><th>Email</th><th>Phone</th><th>License</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.state.list.map(d=> (
                      <tr key={d._id}>
                        <td>{d.name}</td>
                        <td>{d.email}</td>
                        <td>{d.phone}</td>
                        <td>{d.licenseNumber}</td>
                        <td>{d.status}</td>
                        <td>
                          <Button variant="info" size="sm" className="me-2" onClick={()=> this.openEditModal(d)}>Edit</Button>
                          <Button variant="danger" size="sm" onClick={()=> this.deleteDriver(d._id)}>Delete</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Container>

              {/* Edit Driver Modal */}
              <Modal show={this.state.showEditModal} onHide={()=> this.closeEditModal()}>
                <Modal.Header closeButton>
                  <Modal.Title>Edit Driver</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                  <Form onSubmit={this.updateDriver.bind(this)}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Name</Form.Label>
                          <Form.Control ref={this.editName} type="text" placeholder="Driver name" required />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Email</Form.Label>
                          <Form.Control ref={this.editEmail} type="email" placeholder="Email address" required />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Phone</Form.Label>
                          <Form.Control ref={this.editPhone} type="text" placeholder="Phone number" required />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Home Address</Form.Label>
                          <Form.Control ref={this.editAddress} type="text" placeholder="Address" required />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>License Number</Form.Label>
                          <Form.Control ref={this.editLicenseNumber} type="text" placeholder="License number" required />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label>Experience (years)</Form.Label>
                          <Form.Control ref={this.editExperienceYears} type="number" placeholder="Experience" required />
                        </Form.Group>
                      </Col>
                      <Col md={12}>
                        <Form.Group className="mb-2">
                          <Form.Label>License Image URL</Form.Label>
                          <Form.Control ref={this.editLicenseImageUrl} type="text" placeholder="https://..." required />
                        </Form.Group>
                      </Col>
                    </Row>
                    <Button variant="secondary" className="me-2" onClick={()=> this.closeEditModal()}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary">
                      Update Driver
                    </Button>
                  </Form>
                </Modal.Body>
              </Modal>
            </div>
          )
      }
  }


